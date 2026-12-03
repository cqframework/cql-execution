import { isValidDecimal, overflowsOrUnderflows } from '../util/math';
import { Decimal } from './decimal';
import {
  checkUnit,
  convertUnit,
  normalizeUnitsWhenPossible,
  getProductOfUnits,
  getQuotientOfUnits,
  singularCQLDateUnit
} from '../util/units';

// Whether two units are the same without any conversion: the same string, neither has one (null,
// undefined or ''), or the singular and plural of a CQL calendar duration unit (day and days).
function sameUnitWithoutConversion(unit1: any, unit2: any) {
  return singularCQLDateUnit(unit1 || null) === singularCQLDateUnit(unit2 || null);
}

export class Quantity {
  public readonly value: Decimal;

  constructor(
    value?: Decimal | string | number | bigint,
    public unit?: any
  ) {
    if (value == null || (typeof value === 'number' && isNaN(value))) {
      throw new Error('Cannot create a quantity with an undefined value');
    }
    this.value = Decimal.from(value).normalized();
    if (!isValidDecimal(this.value)) {
      throw new Error('Cannot create a quantity with an invalid decimal value');
    }

    // Attempt to parse the unit with UCUM. If it fails, throw a friendly error.
    if (this.unit != null) {
      const validation = checkUnit(this.unit);
      if (!validation.valid) {
        throw new Error(validation.message);
      }
    }
  }

  get isQuantity() {
    return true;
  }

  clone() {
    return new Quantity(this.value, this.unit);
  }

  toString() {
    return `${this.value} '${this.unit}'`;
  }

  sameOrBefore(other: any) {
    if (other != null && other.isQuantity) {
      const otherVal = convertUnit(other.value, other.unit, this.unit);
      if (otherVal == null) {
        return null;
      } else {
        return this.value.lessThanOrEquals(otherVal);
      }
    }
  }

  sameOrAfter(other: any) {
    if (other != null && other.isQuantity) {
      const otherVal = convertUnit(other.value, other.unit, this.unit);
      if (otherVal == null) {
        return null;
      } else {
        return this.value.greaterThanOrEquals(otherVal);
      }
    }
  }

  after(other: any) {
    if (other != null && other.isQuantity) {
      const otherVal = convertUnit(other.value, other.unit, this.unit);
      if (otherVal == null) {
        return null;
      } else {
        return this.value.greaterThan(otherVal);
      }
    }
  }

  before(other: any) {
    if (other != null && other.isQuantity) {
      const otherVal = convertUnit(other.value, other.unit, this.unit);
      if (otherVal == null) {
        return null;
      } else {
        return this.value.lessThan(otherVal);
      }
    }
  }

  equals(other: any) {
    if (other != null && other.isQuantity) {
      if ((!this.unit && other.unit) || (this.unit && !other.unit)) {
        return false;
      } else if (this.unit === other.unit) {
        // same unit, or both are null
        return this.value.equals(other.value);
      } else {
        // TODO: time-based Quantities are defined to have separate calendar duration semantics,
        //  not implemented here.
        // eg, 1 year == 365 days. (Per UCUM unit conversion, 1 year is 365.25 days)
        // https://cql.hl7.org/09-b-cqlreference.html#equal
        const otherVal = convertUnit(other.value, other.unit, this.unit);
        if (otherVal == null) {
          return null;
        } else {
          return this.value.equals(otherVal);
        }
      }
    }
  }

  // "For quantities, equivalent means the values are the same quantity when considering unit
  // conversion (e.g. 100 'cm' ~ 1 'm') and using decimal equivalent semantics for the value."
  // (https://cql.hl7.org/09-b-cqlreference.html#equivalent)
  equivalent(other: any): boolean {
    if (other != null && other.isQuantity && sameUnitWithoutConversion(this.unit, other.unit)) {
      return this.value.equivalent(other.value);
    }
    // TODO: Quantities with different units are compared exactly, as Equal compares them.
    //  Rounding after unit conversion would make 1 year ~ 400 days true (400 days is 1.1 years,
    //  which rounds to 1), so it waits on calendar duration semantics (see equals).
    // Equivalence is never null, so quantities whose units can't be compared are not equivalent.
    return this.equals(other) ?? false;
  }

  convertUnit(toUnit: any) {
    const value = convertUnit(this.value, this.unit, toUnit);
    // Need to pass through constructor again to catch invalid units
    return new Quantity(value, toUnit);
  }

  dividedBy(other: any, truncated?: boolean) {
    if (
      other == null ||
      other === 0 ||
      (other.value != null && Decimal.from(other.value).equals(0))
    ) {
      return null;
    } else if (!other.isQuantity) {
      // convert it to a quantity w/ unit 1
      other = new Quantity(other, '1');
    }

    const [val1, unit1, val2, unit2] = normalizeUnitsWhenPossible(
      this.value,
      this.unit,
      other.value,
      other.unit
    );
    const resultValue = truncated ? val1.truncatedDivideBy(val2) : val1.divideBy(val2);
    const resultUnit = getQuotientOfUnits(unit1, unit2);

    // Check for invalid unit or value
    if (resultUnit == null || overflowsOrUnderflows(resultValue)) {
      return null;
    }
    return new Quantity(resultValue, resultUnit);
  }

  modulo(other: any) {
    if (other == null) {
      return null;
    } else if (!other.isQuantity) {
      // convert it to a quantity w/ unit 1
      other = new Quantity(other, '1');
    }

    if (Decimal.from(other.value).equals(0)) {
      // modulo by zero results in null according to specification
      return null;
    }

    const [val1, unit1, val2, unit2] = normalizeUnitsWhenPossible(
      this.value,
      this.unit,
      other.value,
      other.unit
    );

    // The remainder only makes sense when both sides end up in the same unit, except that a
    // unitless divisor has no dimension to convert, so the remainder keeps the dividend's unit
    // (10 'g' mod 3 is 1 'g', as 10 'g' / 3 is 3.33 'g')
    if (unit1 !== unit2 && unit2 !== '1') {
      return null;
    }

    const resultValue = val1.modulo(val2);
    if (overflowsOrUnderflows(resultValue)) {
      return null;
    }
    return new Quantity(resultValue, unit1);
  }

  multiplyBy(other: any) {
    if (other == null) {
      return null;
    } else if (!other.isQuantity) {
      // convert it to a quantity w/ unit 1
      other = new Quantity(other, '1');
    }

    const [val1, unit1, val2, unit2] = normalizeUnitsWhenPossible(
      this.value,
      this.unit,
      other.value,
      other.unit
    );
    const resultValue = val1.multiplyBy(val2);
    const resultUnit = getProductOfUnits(unit1, unit2);

    // Check for invalid unit or value
    if (resultUnit == null || overflowsOrUnderflows(resultValue)) {
      return null;
    }
    return new Quantity(resultValue, resultUnit);
  }
}

export function parseQuantity(str: string) {
  const components = /([+|-]?\d+\.?\d*)\s*('(.+)')?/.exec(str);
  if (components != null && components[1] != null) {
    const value = Decimal.from(components[1]);
    if (!isValidDecimal(value)) {
      return null;
    }
    let unit;
    if (components[3] != null) {
      unit = components[3].trim();
    } else {
      unit = '';
    }
    return new Quantity(value, unit);
  } else {
    return null;
  }
}
