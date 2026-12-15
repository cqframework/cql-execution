import { Uncertainty } from '../datatypes/uncertainty';

function areNumbers(a: any, b: any) {
  return typeof a === 'number' && typeof b === 'number';
}

function areBigInts(a: any, b: any) {
  return typeof a === 'bigint' && typeof b === 'bigint';
}

function areStrings(a: any, b: any) {
  return typeof a === 'string' && typeof b === 'string';
}

function areDecimals(a: any, b: any) {
  return a?.isDecimal && b?.isDecimal;
}

function areDateTimesOrQuantities(a: any, b: any) {
  return (
    (a && a.isDateTime && b && b.isDateTime) ||
    (a && a.isDate && b && b.isDate) ||
    (a && a.isQuantity && b && b.isQuantity)
  );
}

function isUncertainty(x: any) {
  return x instanceof Uncertainty;
}

export function lessThan(a: any, b: any, precision?: any) {
  if (areNumbers(a, b) || areBigInts(a, b) || areStrings(a, b)) {
    return a < b;
  } else if (areDecimals(a, b)) {
    return a.lessThan(b);
  } else if (areDateTimesOrQuantities(a, b)) {
    return a.before(b, precision);
  } else if (isUncertainty(a)) {
    return a.lessThan(b, precision);
  } else if (isUncertainty(b)) {
    return Uncertainty.from(a).lessThan(b, precision);
  } else {
    return null;
  }
}

export function lessThanOrEquals(a: any, b: any, precision?: any) {
  if (areNumbers(a, b) || areBigInts(a, b) || areStrings(a, b)) {
    return a <= b;
  } else if (areDecimals(a, b)) {
    return a.lessThanOrEquals(b);
  } else if (areDateTimesOrQuantities(a, b)) {
    return a.sameOrBefore(b, precision);
  } else if (isUncertainty(a)) {
    return a.lessThanOrEquals(b, precision);
  } else if (isUncertainty(b)) {
    return Uncertainty.from(a).lessThanOrEquals(b, precision);
  } else {
    return null;
  }
}

export function greaterThan(a: any, b: any, precision?: any) {
  if (areNumbers(a, b) || areBigInts(a, b) || areStrings(a, b)) {
    return a > b;
  } else if (areDecimals(a, b)) {
    return a.greaterThan(b);
  } else if (areDateTimesOrQuantities(a, b)) {
    return a.after(b, precision);
  } else if (isUncertainty(a)) {
    return a.greaterThan(b, precision);
  } else if (isUncertainty(b)) {
    return Uncertainty.from(a).greaterThan(b, precision);
  } else {
    return null;
  }
}

export function greaterThanOrEquals(a: any, b: any, precision?: any) {
  if (areNumbers(a, b) || areBigInts(a, b) || areStrings(a, b)) {
    return a >= b;
  } else if (areDecimals(a, b)) {
    return a.greaterThanOrEquals(b);
  } else if (areDateTimesOrQuantities(a, b)) {
    return a.sameOrAfter(b, precision);
  } else if (isUncertainty(a)) {
    return a.greaterThanOrEquals(b, precision);
  } else if (isUncertainty(b)) {
    return Uncertainty.from(a).greaterThanOrEquals(b, precision);
  } else {
    return null;
  }
}

export function equivalent(a: any, b: any) {
  if (a == null && b == null) {
    return true;
  }
  if (a == null || b == null) {
    return false;
  }

  if (isCode(a)) {
    return codesAreEquivalent(a, b);
  }

  // Quantity equivalence is the same as Quantity equality
  if (a.isQuantity) {
    return a.equals(b);
  }

  // Use overloaded 'equivalent' function if it is available
  if (typeof a.equivalent === 'function') {
    return a.equivalent(b);
  }

  const [aClass, bClass] = getClassOfObjects(a, b);

  switch (aClass) {
    case '[object Array]':
      return compareEveryItemInArrays(a, b, equivalent);
    case '[object Object]':
      return compareObjects(a, b, equivalent);
    case '[object String]':
      // Make sure b is also a string
      if (bClass === '[object String]') {
        // String equivalence is case- and locale insensitive
        a = a.replace(/\s/g, ' ');
        b = b.replace(/\s/g, ' ');
        return a.localeCompare(b, 'en', { sensitivity: 'base' }) === 0;
      }
      break;
  }

  return equals(a, b);
}

function isCode(object: any) {
  return object.hasMatch && typeof object.hasMatch === 'function';
}

function codesAreEquivalent(code1: any, code2: any) {
  return code1.hasMatch(code2);
}

function getClassOfObjects(object1: any, object2: any) {
  return [object1, object2].map(obj => ({}).toString.call(obj));
}

function compareEveryItemInArrays(array1: any[], array2: any[], comparisonFunction: any) {
  return (
    array1.length === array2.length &&
    array1.every((item, i) => comparisonFunction(item, array2[i]))
  );
}

// Lists are equal if they have the same number of elements and, in order, the elements are equal
// using equality semantics, "with the exception that null elements are considered equal"
// (https://cql.hl7.org/09-b-cqlreference.html#equal, since CQL 1.4). The element results are
// combined as a conjunction, so a known difference gives false even if another element gives null.
function listsAreEqual(a: any[], b: any[]): boolean | null {
  if (a.length !== b.length) {
    return false;
  }
  let unknown = false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] == null && b[i] == null) {
      continue;
    }
    const result = equals(a[i], b[i]);
    if (result === false) {
      return false;
    } else if (result == null) {
      unknown = true;
    }
  }
  return unknown ? null : true;
}

function compareObjects(a: any, b: any, comparisonFunction: any) {
  if (!classesEqual(a, b)) {
    return false;
  }
  return deepCompareKeysAndValues(a, b, comparisonFunction);
}

function classesEqual(object1: any, object2: any) {
  return object2 instanceof object1.constructor && object1 instanceof object2.constructor;
}

function deepCompareKeysAndValues(a: any, b: any, comparisonFunction: any) {
  let finalComparisonResult;
  const aKeys = getKeysFromObject(a).sort();
  const bKeys = getKeysFromObject(b).sort();
  // Array.every() will only return true or false, so set a flag for if we should return null
  let shouldReturnNull = false;
  // Check if both arrays of keys are the same length and key names match
  if (aKeys.length === bKeys.length && aKeys.every((value, index) => value === bKeys[index])) {
    finalComparisonResult = aKeys.every(key => {
      // if both are null we should return true to satisfy ignoring empty values in tuples
      if (a[key] == null && b[key] == null) {
        return true;
      }
      const comparisonResult = comparisonFunction(a[key], b[key]);
      if (comparisonResult === null) {
        shouldReturnNull = true;
        return true;
      }
      return comparisonResult;
    });
  } else {
    finalComparisonResult = false;
  }

  if (finalComparisonResult && shouldReturnNull) {
    return null;
  }
  return finalComparisonResult;
}

function getKeysFromObject(object: any) {
  return Object.keys(object).filter(k => !isFunction(object[k]));
}

function isFunction(input: any) {
  return input instanceof Function || {}.toString.call(input) === '[object Function]';
}

export function equals(a: any, b: any) {
  // Handle null cases first: spec says if either is null, return null
  if (a == null || b == null) {
    return null;
  }

  // If one is a Quantity, use the Quantity equals function
  if (a && a.isQuantity) {
    return a.equals(b);
  }

  // If one is a Ratio, use the ratio equals function
  if (a && a.isRatio) {
    return a.equals(b);
  }

  // If one is an Uncertainty, convert the other to an Uncertainty
  if (a instanceof Uncertainty) {
    b = Uncertainty.from(b);
  } else if (b instanceof Uncertainty) {
    a = Uncertainty.from(a);
  }

  // Use overloaded 'equals' function if it is available
  if (typeof a.equals === 'function') {
    return a.equals(b);
  }

  // Return true of the objects are primitives and are strictly equal
  if (
    (typeof a === typeof b && typeof a === 'string') ||
    typeof a === 'number' ||
    typeof a === 'bigint' ||
    typeof a === 'boolean'
  ) {
    return a === b;
  }

  // Return false if they are instances of different classes
  const [aClass, bClass] = getClassOfObjects(a, b);
  if (aClass !== bClass) {
    return false;
  }

  switch (aClass) {
    case '[object Date]':
      // Compare the ms since epoch
      return a.getTime() === b.getTime();
    case '[object RegExp]':
      // Compare the components of the regular expression
      return ['source', 'global', 'ignoreCase', 'multiline'].every(p => a[p] === b[p]);
    case '[object Array]':
      return listsAreEqual(a, b);
    case '[object Object]':
      return compareObjects(a, b, equals);
    case '[object Function]':
      return a.toString() === b.toString();
  }

  // If we made it this far, we can't handle it
  return false;
}
