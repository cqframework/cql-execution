import * as ucum from '@lhncbc/ucum-lhc';
import { Decimal } from '../datatypes/decimal';
const utils = ucum.UcumLhcUtils.getInstance();

// The CQL specification says that dates are based on the Gregorian calendar, so CQL-based year and month
// identifiers will be matched to the UCUM gregorian units. See http://unitsofmeasure.org/ucum.html#para-31
const CQL_TO_UCUM_DATE_UNITS = {
  years: 'a_g',
  year: 'a_g',
  months: 'mo_g',
  month: 'mo_g',
  weeks: 'wk',
  week: 'wk',
  days: 'd',
  day: 'd',
  hours: 'h',
  hour: 'h',
  minutes: 'min',
  minute: 'min',
  seconds: 's',
  second: 's',
  milliseconds: 'ms',
  millisecond: 'ms'
};

type CQLUnitKey = keyof typeof CQL_TO_UCUM_DATE_UNITS;

const UCUM_TO_CQL_DATE_UNITS = {
  a: 'year',
  a_j: 'year',
  a_g: 'year',
  mo: 'month',
  mo_j: 'month',
  mo_g: 'month',
  wk: 'week',
  d: 'day',
  h: 'hour',
  min: 'minute',
  s: 'second',
  ms: 'millisecond'
};

type UCUMUnitKey = keyof typeof UCUM_TO_CQL_DATE_UNITS;

// Cache Map<string, boolean> for unit validity results so we dont have to go to ucum-lhc for every check.
const unitValidityCache = new Map();

export function checkUnit(unit: any, allowEmptyUnits = true, allowCQLDateUnits = true) {
  if (allowEmptyUnits) {
    unit = fixEmptyUnit(unit);
  }
  if (allowCQLDateUnits) {
    unit = fixCQLDateUnit(unit);
  }
  if (!unitValidityCache.has(unit)) {
    const result = utils.validateUnitString(unit, true);
    if (result.status === 'valid') {
      unitValidityCache.set(unit, { valid: true });
    } else {
      let msg = `Invalid UCUM unit: '${unit}'.`;
      if (result.ucumCode != null) {
        msg += ` Did you mean '${result.ucumCode}'?`;
      }
      unitValidityCache.set(unit, { valid: false, message: msg });
    }
  }
  return unitValidityCache.get(unit);
}

export function convertUnit(fromVal: Decimal, fromUnit: any, toUnit: any) {
  [fromUnit, toUnit] = [fromUnit, toUnit].map(fixUnit);
  if (fromUnit === toUnit) {
    return fromVal;
  }
  // IMPORTANT: the UCUM library operates on raw JS numbers, not our Decimal
  // this means that extremely large or extremely small numbers could lose precision via this function.
  // To prevent this, instead of converting fromVal directly, convert 1 unit to get the conversion factor,
  // and manually multiply the fromVal by it.
  // First though, make sure the units can be safely converted by simple scalar factor.
  // Units that cannot because they require a special function, such as C <--> F,
  // fall back to calling the UCUM library directly.
  const testFrom = utils.convertToBaseUnits(fromUnit, 1);
  const testTo = utils.convertToBaseUnits(toUnit, 1);

  if (testFrom.status !== 'succeeded' || testTo.status !== 'succeeded') {
    return;
  }

  let rawResult: Decimal;
  if (testFrom.fromUnitIsSpecial === false && testTo.fromUnitIsSpecial === false) {
    const conversion = utils.convertUnitTo(fromUnit, 1, toUnit);
    if (conversion.status !== 'succeeded') {
      return;
    }
    // NOTE: conversion factor is a JS number and can itself be imprecise, eg, inches to m is 0.025400000000000002
    rawResult = fromVal.multiplyBy(conversion.toVal);
  } else {
    // units are special, so call the library with the exact value
    const result = utils.convertUnitTo(fromUnit, fromVal.toNumber(), toUnit);
    if (result.status !== 'succeeded') {
      return;
    }
    rawResult = Decimal.from(result.toVal);
  }
  // IMPORTANT: Experimentation shows JS number issues are more common than one might anticipate,
  // eg 0 C to F produces "31.999999999999943" which gets normalized to "32.00000000".
  // Since Decimal scale is relevant, drop trailing zeros here,
  // then ensure a minimum scale matching the input value's scale.
  // This may produce results with different scale than pure Decimal arithmetic would,
  // but should never impact the value, only the scale.
  return rawResult.normalized().withoutTrailingZeros().withMinimumScale(fromVal.scale);
}

export function normalizeUnitsWhenPossible(val1: Decimal, unit1: any, val2: Decimal, unit2: any) {
  // If both units are CQL date units, return CQL date units
  const useCQLDateUnits = unit1 in CQL_TO_UCUM_DATE_UNITS && unit2 in CQL_TO_UCUM_DATE_UNITS;
  const resultConverter = (unit: any) => {
    return useCQLDateUnits ? convertToCQLDateUnit(unit) : unit;
  };

  [unit1, unit2] = [unit1, unit2].map(u => fixUnit(u) as CQLUnitKey);
  if (unit1 === unit2) {
    return [val1, unit1, val2, unit2];
  }
  const baseUnit1 = getBaseUnitAndPower(unit1)[0];
  const baseUnit2 = getBaseUnitAndPower(unit2)[0];
  const [newVal2, newUnit2] = convertToBaseUnit(val2, unit2, baseUnit1);
  if (newVal2 == null) {
    // it was not convertible, so just return the quantities as-is
    return [val1, resultConverter(unit1), val2, resultConverter(unit2)];
  }
  // If the new val2 >= old val2, return since we prefer conversion to smaller units
  if (newVal2.greaterThanOrEquals(val2)) {
    return [val1, resultConverter(unit1), newVal2, resultConverter(newUnit2)];
  }
  // else it was a conversion to a larger unit, so go the other way around
  const [newVal1, newUnit1] = convertToBaseUnit(val1, unit1, baseUnit2);
  if (newVal1 == null) {
    // this should not happen since we established they are convertible, but just in case...
    return [val1, resultConverter(unit1), newVal2, resultConverter(newUnit2)];
  }
  return [newVal1, resultConverter(newUnit1), val2, resultConverter(unit2)];
}

export function convertToCQLDateUnit(unit: any) {
  let dateUnit;
  if (unit in CQL_TO_UCUM_DATE_UNITS) {
    // it's already a CQL unit, so return it as-is, removing trailing 's' if necessary (e.g., years -> year)
    dateUnit = unit.replace(/s$/, '');
  } else if (unit in UCUM_TO_CQL_DATE_UNITS) {
    dateUnit = UCUM_TO_CQL_DATE_UNITS[unit as UCUMUnitKey];
  }
  return dateUnit;
}

export function compareUnits(unit1: any, unit2: any) {
  try {
    const c = convertUnit(Decimal.from(1), unit1, unit2);
    if (c && c.greaterThan(1)) {
      // unit1 is bigger (less precise)
      return 1;
    } else if (c && c.lessThan(1)) {
      // unit1 is smaller
      return -1;
    }
    //units are the same
    return 0;
  } catch {
    return null;
  }
}

export function getProductOfUnits(unit1: any, unit2: any): any {
  [unit1, unit2] = [unit1, unit2].map(fixEmptyUnit);
  if (!checkUnit(unit1).valid || !checkUnit(unit2).valid) {
    return null;
  }

  // Multiplying by 1 changes nothing, so keep the other unit as it was written
  if (unit2 === '1') {
    return fixUnit(unit1);
  } else if (unit1 === '1') {
    return fixUnit(unit2);
  }

  // Group like base units to combine powers
  // e.g., 'm.L' * 'm' ==> { m: 2, L: 1 }; 'mg/kg/d' * 'kg' ==> { mg: 1, kg: 0, d: -1 }
  const factorPowerMap = new Map<string, number>();
  addFactorPowers(unit1, factorPowerMap);
  addFactorPowers(unit2, factorPowerMap);
  const product = buildUnit(factorPowerMap);
  return checkUnit(product).valid ? product : null;
}

export function getQuotientOfUnits(unit1: any, unit2: any) {
  [unit1, unit2] = [unit1, unit2].map(fixEmptyUnit);
  if (!checkUnit(unit1).valid || !checkUnit(unit2).valid) {
    return null;
  }

  // Try to simplify division when neither unit contains a divisor itself
  if (unit1.indexOf('/') === -1 && unit2.indexOf('/') === -1) {
    // Get all the individual units in numerator and denominator accounting for multipliers
    // (e.g., 'm.L'), and then group like base units to combine powers, inversing denominator
    // powers since they are being divided.
    // e.g., 'm3.L' / 'm' ==> { m: 2, L: -1}; 'm.L' / '1' ==> { m: 1, L: 1 }; '1' / '1' ==> { 1: 0 }
    const factorPowerMap = new Map();
    unit1.split('.').forEach((factor: any) => {
      const [baseUnit, power] = getBaseUnitAndPower(factor);
      const accumulatedPower = (factorPowerMap.get(baseUnit) || 0) + power;
      factorPowerMap.set(baseUnit, accumulatedPower);
    });
    unit2.split('.').forEach((factor: any) => {
      const [baseUnit, power] = getBaseUnitAndPower(factor);
      const accumulatedPower = (factorPowerMap.get(baseUnit) || 0) - power;
      factorPowerMap.set(baseUnit, accumulatedPower);
    });

    return buildUnit(factorPowerMap);
  }

  // One of the units had a divisor, so don't try to be too smart; just construct it from the parts
  if (unit1 === unit2) {
    // e.g. 'm/g' / 'm/g' ==> '1'
    return '1';
  } else if (unit2 === '1') {
    // e.g., 'm/g' / '1' ==> 'm/g/'
    return unit1;
  } else {
    // denominator is unit2, wrapped in parentheses if necessary
    const denominator = /[./]/.test(unit2) ? `(${unit2})` : unit2;
    if (unit1 === '1') {
      // e.g., '1' / 'm' ==> '/m'; '1' / 'm.g' ==> '/(m.g)'
      return `/${denominator}`;
    }
    // e.g., 'L' / 'm' ==> 'L/m'; 'L' / 'm.g' ==> 'L/(m.g)'
    return `${unit1}/${denominator}`;
  }
}

// UNEXPORTED FUNCTIONS

// Adds the power of each factor in the unit to the map. UCUM evaluates '.' and '/' from left to
// right, so in 'mg/kg/d' both kg and d are divisors.
function addFactorPowers(unit: string, factorPowerMap: Map<string, number>) {
  let sign = 1;
  const groupSigns = [sign];
  // Annotations (e.g., '{1.73_m2}') and brackets (e.g., 'B[10.nV]') can contain operators, so match
  // them whole
  for (const [token] of unit.matchAll(/[./()]|(?:\{[^}]*\}|\[[^\]]*\]|[^./(){[\s])+/g)) {
    const groupSign = groupSigns[groupSigns.length - 1];
    if (token === '.') {
      sign = groupSign;
    } else if (token === '/') {
      sign = -groupSign;
    } else if (token === '(') {
      groupSigns.push(sign);
    } else if (token === ')') {
      groupSigns.pop();
    } else {
      const [baseUnit, power] = getBaseUnitAndPower(token);
      factorPowerMap.set(baseUnit, (factorPowerMap.get(baseUnit) || 0) + sign * power);
    }
  }
}

function buildUnit(factorPowerMap: Map<string, number>) {
  // Construct the numerator from factors with positive power, and denominator from factors
  // with negative power, filtering out base `1` and power 0 (which is also 1).
  // e.g. numerator:   { m: 2, L: -2 } ==> 'm2'; { 1: 1, L: -1 } => ''
  // e.g. denominator: { m: 2, L: -2 } ==> 'L2'; { 1: 1, L: -1 } => 'L'
  const numerator = Array.from(factorPowerMap.entries())
    .filter(([base, power]) => base !== '1' && power > 0)
    .map(([base, power]) => buildFactor(base, power))
    .join('.');
  let denominator = Array.from(factorPowerMap.entries())
    .filter(([base, power]) => base !== '1' && power < 0)
    .map(([base, power]) => buildFactor(base, power * -1))
    .join('.');
  // wrap the denominator in parentheses if necessary
  denominator = /[.]/.test(denominator) ? `(${denominator})` : denominator;
  return fixUnit(`${numerator}${denominator !== '' ? '/' + denominator : ''}`);
}

function buildFactor(base: string, power: number) {
  // A power after a number would read as more digits (24 squared is not '242'), and a power after an
  // annotation is not valid, so repeat those instead
  if (/^\d+$|\}$/.test(base)) {
    return Array(power).fill(base).join('.');
  }
  return `${base}${power > 1 ? power : ''}`;
}

function convertToBaseUnit(fromVal: Decimal, fromUnit: any, toBaseUnit: any) {
  const fromPower = getBaseUnitAndPower(fromUnit)[1];
  const toUnit = fromPower === 1 ? toBaseUnit : `${toBaseUnit}${fromPower}`;
  const newVal = convertUnit(fromVal, fromUnit, toUnit);
  return newVal != null ? [newVal, toUnit] : [];
}

function getBaseUnitAndPower(unit: any) {
  // don't try to extract power from complex units (containing multipliers or divisors)
  if (/[./]/.test(unit)) {
    return [unit, 1];
  }
  unit = fixUnit(unit);
  let [term, power] = unit.match(/^(.*[^-\d])?([-]?\d*)$/).slice(1);
  if (term == null || term === '') {
    term = power;
    power = '1';
  } else if (power == null || power === '') {
    power = '1';
  }
  return [term, parseInt(power)];
}

function fixEmptyUnit(unit: any) {
  if (unit == null || (unit.trim && unit.trim() === '')) {
    return '1';
  }
  return unit;
}

function fixCQLDateUnit(unit: CQLUnitKey) {
  return CQL_TO_UCUM_DATE_UNITS[unit] || unit;
}

function fixUnit(unit: any) {
  return fixCQLDateUnit(fixEmptyUnit(unit));
}
