import { Quantity } from './datatypes';
import { ThreeValuedLogic } from './logic';

export class Ratio {
  constructor(
    public numerator: Quantity,
    public denominator: Quantity
  ) {
    if (numerator == null) {
      throw new Error('Cannot create a ratio with an undefined numerator');
    }

    if (denominator == null) {
      throw new Error('Cannot create a ratio with an undefined denominator');
    }
  }

  get isRatio() {
    return true;
  }

  clone() {
    return new Ratio(this.numerator.clone(), this.denominator.clone());
  }

  toString() {
    return `${this.numerator.toString()} : ${this.denominator.toString()}`;
  }

  equals(other: Ratio) {
    if (other != null && other.isRatio) {
      // Ratios are equal when their numerators and denominators are equal, using Quantity
      // equality (https://cql.hl7.org/09-b-cqlreference.html#equal), so 1:8 = 2:16 is false.
      return ThreeValuedLogic.and(
        this.numerator.equals(other.numerator) ?? null,
        this.denominator.equals(other.denominator) ?? null
      );
    } else {
      return false;
    }
  }

  equivalent(other: Ratio) {
    // Ratios are equivalent when they represent the same ratio, so 1:100 ~ 10:1000 is true
    // (https://cql.hl7.org/09-b-cqlreference.html#equivalent).
    if (other != null && other.isRatio) {
      // Equal ratios are equivalent, even when there's no quotient to compare (e.g. 1:0 ~ 1:0)
      if (this.equals(other) === true) {
        return true;
      }
      const divided_this = this.numerator.dividedBy(this.denominator);
      const divided_other = other.numerator.dividedBy(other.denominator);
      const equal = divided_this?.equals(divided_other);
      return equal != null ? equal : false;
    } else {
      return false;
    }
  }
}
