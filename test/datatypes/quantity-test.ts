import should from 'should';
import { Quantity } from '../../src/datatypes/quantity';
import * as MathUtil from '../../src/util/math';

describe('Quantity', () => {
  it('should allow creation of Quantity with valid ucum units', () =>
    should.doesNotThrow(() => new Quantity(42.424242, 'mm')));

  it('should allow creation of Quantity with valid ucum units on multiple uses of same unit', () =>
    should.doesNotThrow(() => {
      new Quantity(42.424242, 'cm');
      new Quantity(43.434242, 'cm');
    }));

  it('should allow creation of Quantity with valid ucum converted time units', () =>
    should.doesNotThrow(() => new Quantity(3, 'years')));

  it('should throw error when creating Quantity with invalid ucum units', () =>
    should.throws(() => new Quantity(42.424242, 'quacks')));

  it('should throw error when creating Quantity with invalid ucum units on multiple uses of same unit', () => {
    should.throws(() => new Quantity(42.424242, 'caches'));
    should.throws(() => new Quantity(44.4242242, 'caches'));
  });

  it('should allow creation of Quantity with no unit', () =>
    should.doesNotThrow(() => new Quantity(9)));

  it('should allow creation of Quantity with empty string unit', () =>
    should.doesNotThrow(() => new Quantity(9, '')));

  it('should allow for the value of the quantity to be null', () =>
    should.throws(() => {
      const q = new Quantity(null, 'mg');
      should.equal(q.value, null);
    }));

  it('should convert undefined values to null', () =>
    should.throws(() => {
      const q = new Quantity(undefined, 'mg');
      should.equal(q.value, null);
    }));

  it('should throw an error if value is a string that is not a number', () =>
    should.throws(() => new Quantity('twenty', 'mg')));

  it('should throw an error if value is NaN', () => should.throws(() => new Quantity(NaN, 'mg')));

  it('should handle cql temporal keywords with ucum units', () => {
    const a = new Quantity(1, 'd');
    const b = new Quantity(1, 'day');
    a.equals(b).should.equal(true);
  });

  it('dividing identical units should result in default unit', () => {
    const numerator = new Quantity(-5.5, 'mg');
    const denominator = new Quantity(2.0, 'mg');
    const result = numerator.dividedBy(denominator);
    result.unit.should.equal('1');
    result.value.should.equalDecimal(-2.75);
  });

  it('should allow for singular time units', () => {
    const year = new Quantity(4, 'year');
    const month = new Quantity(4, 'month');
    const day = new Quantity(4, 'day');
    const hour = new Quantity(4, 'hour');
    const minute = new Quantity(4, 'minute');
    const second = new Quantity(4, 'second');
    const millisecond = new Quantity(4, 'millisecond');
    year.equals(new Quantity(4, 'years')).should.be.true();
    month.equals(new Quantity(4, 'months')).should.be.true();
    day.equals(new Quantity(4, 'days')).should.be.true();
    hour.equals(new Quantity(4, 'hours')).should.be.true();
    minute.equals(new Quantity(4, 'minutes')).should.be.true();
    second.equals(new Quantity(4, 'seconds')).should.be.true();
    millisecond.equals(new Quantity(4, 'milliseconds')).should.be.true();
  });

  it('added to Quantity with invalid ucum units results in null', () => {
    const quantity1 = new Quantity(2, 'm');
    const quantity2 = new Quantity(2, 'm');
    quantity2.unit = 'fakeUnit';
    should(MathUtil.add(quantity1, quantity2)).be.null();
  });

  it('subtracted from Quantity with invalid ucum units results in null', () => {
    const quantity1 = new Quantity(2, 'm');
    const quantity2 = new Quantity(2, 'm');
    quantity2.unit = 'fakeUnit';
    should(MathUtil.subtract(quantity1, quantity2)).be.null();
  });

  it('multiplied by Quantity with invalid ucum units results in null', () => {
    const quantity1 = new Quantity(2, 'm');
    const quantity2 = new Quantity(2, 'm');
    quantity2.unit = 'fakeUnit';
    should(quantity1.multiplyBy(quantity2)).be.null();
  });

  it('divided by Quantity with invalid ucum units results in null', () => {
    const quantity1 = new Quantity(2, 'm');
    const quantity2 = new Quantity(2, 'm');
    quantity2.unit = 'fakeUnit';
    should(quantity1.dividedBy(quantity2)).be.null();
  });

  it('should compute modulo of quantities with the same unit', () => {
    new Quantity(3.5, 'cm')
      .modulo(new Quantity(3, 'cm'))
      .equals(new Quantity(0.5, 'cm'))
      .should.be.true();
    new Quantity(10.0, 'g')
      .modulo(new Quantity(3.0, 'g'))
      .equals(new Quantity(1.0, 'g'))
      .should.be.true();
    new Quantity(-10, 'g')
      .modulo(new Quantity(3, 'g'))
      .equals(new Quantity(-1, 'g'))
      .should.be.true();
  });

  it('should convert units when possible to compute modulo', () => {
    const result = new Quantity(1.0, 'm').modulo(new Quantity(30.0, 'cm'));
    result.unit.should.equal('cm');
    result.value.should.equalDecimal(10);
    result.equals(new Quantity(0.1, 'm')).should.be.true();
  });

  it('should keep the unit of the dividend for modulo by a unitless value', () => {
    const result = new Quantity(10.0, 'g').modulo(3);
    result.unit.should.equal('g');
    result.value.should.equalDecimal(1);
    new Quantity(10.0, 'g')
      .modulo(new Quantity(3, '1'))
      .equals(new Quantity(1, 'g'))
      .should.be.true();
  });

  it('should return null for modulo by zero', () => {
    should(new Quantity(10.0, 'g').modulo(new Quantity(0.0, 'g'))).be.null();
    should(new Quantity(10.0, 'g').modulo(null)).be.null();
  });

  it('should return null for modulo when units cannot be converted', () => {
    should(new Quantity(10.0, 'g').modulo(new Quantity(3.0, 'cm'))).be.null();
  });

  it('should convert units when possible to perform arithmetic', () => {
    const divide = new Quantity(8, 'm').dividedBy(new Quantity(50, 'cm'));
    divide.equals(new Quantity(16, '1')).should.be.true();
    const multiply = new Quantity(8, 'cm').multiplyBy(new Quantity(2, 'm'));
    multiply.equals(new Quantity(0.16, 'm2')).should.be.true();
    const add = MathUtil.add(new Quantity(8, 'cm'), new Quantity(2, 'm'));
    add.equals(new Quantity(2.08, 'm')).should.be.true();
    const subtract = MathUtil.subtract(new Quantity(150, 'cm'), new Quantity(1, 'm'));
    subtract.equals(new Quantity(0.5, 'm')).should.be.true();
  });

  it('should return null when units are mismatched and cannot be converted', () => {
    const add = MathUtil.add(new Quantity(8, 'cm'), new Quantity(2, 'g'));
    should.not.exist(add);
    const subtract = MathUtil.subtract(new Quantity(150, 'cm'), new Quantity(1, 'mg'));
    should.not.exist(subtract);
  });

  const types = [null, undefined, ''];
  for (const unit of types) {
    (unit => {
      it('should treat ' + unit + ' the same as a "1" in calculations', () => {
        const divideWithOneOnRight = new Quantity(8, 'm').dividedBy(new Quantity(2, '1'));
        const divideWithNullOnRight = new Quantity(8, 'm').dividedBy(new Quantity(2, unit));
        divideWithOneOnRight.should.deepEqual(divideWithNullOnRight);
        const multiplyWithOneOnRight = new Quantity(8, 'm').multiplyBy(new Quantity(2, '1'));
        const multiplyWithNullOnRight = new Quantity(8, 'm').multiplyBy(new Quantity(2, unit));
        multiplyWithOneOnRight.should.deepEqual(multiplyWithNullOnRight);
        const addWithOneOnRight = MathUtil.add(new Quantity(8, '1'), new Quantity(2, '1'));
        const addWithNullOnRight = MathUtil.add(new Quantity(8, '1'), new Quantity(2, unit));
        addWithOneOnRight.should.deepEqual(addWithNullOnRight);
        const subtractWithOneOnRight = MathUtil.subtract(
          new Quantity(8, '1'),
          new Quantity(2, '1')
        );
        const subtractWithNullOnRight = MathUtil.subtract(
          new Quantity(8, '1'),
          new Quantity(2, unit)
        );
        subtractWithOneOnRight.should.deepEqual(subtractWithNullOnRight);

        const divideWithOneOnLeft = new Quantity(8, '1').dividedBy(new Quantity(2, 'm'));
        const divideWithNullOnLeft = new Quantity(8, unit).dividedBy(new Quantity(2, 'm'));
        divideWithOneOnLeft.should.deepEqual(divideWithNullOnLeft);
        const multiplyWithOneOnLeft = new Quantity(8, '1').multiplyBy(new Quantity(2, 'm'));
        const multiplyWithNullOnLeft = new Quantity(8, unit).multiplyBy(new Quantity(2, 'm'));
        multiplyWithOneOnLeft.should.deepEqual(multiplyWithNullOnLeft);
        const addWithOneOnLeft = MathUtil.add(new Quantity(8, '1'), new Quantity(2, '1'));
        const addWithNullOnLeft = MathUtil.add(new Quantity(8, unit), new Quantity(2, '1'));
        addWithOneOnLeft.should.deepEqual(addWithNullOnLeft);
        const subtractWithOneOnLeft = MathUtil.subtract(new Quantity(8, '1'), new Quantity(2, '1'));
        const subtractWithNullOnLeft = MathUtil.subtract(
          new Quantity(8, unit),
          new Quantity(2, '1')
        );
        subtractWithOneOnLeft.should.deepEqual(subtractWithNullOnLeft);
      });
    })(unit);
  }

  describe('equivalent', () => {
    it('should compare the values with decimal equivalence', () => {
      new Quantity('1.0', 'g').equivalent(new Quantity('1.04', 'g')).should.be.true();
      new Quantity('1.04', 'g').equivalent(new Quantity('1.0', 'g')).should.be.true();
      new Quantity(1, 'g').equivalent(new Quantity('1.6', 'g')).should.be.false();
    });

    it('should treat the singular and plural of a calendar duration unit as the same unit', () => {
      new Quantity('1.0', 'day').equivalent(new Quantity('1.04', 'days')).should.be.true();
      new Quantity('1.0', 'years').equivalent(new Quantity('1.04', 'year')).should.be.true();
      new Quantity(1, 'day').equivalent(new Quantity('1.6', 'days')).should.be.false();
    });

    it('should convert quantities with different units', () => {
      new Quantity(100, 'cm').equivalent(new Quantity(1, 'm')).should.be.true();
    });

    it('should be false for units that cannot be compared', () => {
      new Quantity(1, 'g').equivalent(new Quantity(1, 'm')).should.be.false();
    });

    it('should be false when only one quantity has a unit', () => {
      new Quantity(1, 'g').equivalent(new Quantity(1)).should.be.false();
      new Quantity(1).equivalent(new Quantity(1, 'g')).should.be.false();
    });

    it('should be true for quantities without units that are equivalent', () => {
      new Quantity('1.0').equivalent(new Quantity('1.04')).should.be.true();
      new Quantity('1.0', null).equivalent(new Quantity('1.04')).should.be.true();
      new Quantity('1.0', '').equivalent(new Quantity('1.04', null)).should.be.true();
    });

    it('should be false for null and for values that are not quantities', () => {
      new Quantity(1, 'g').equivalent(null).should.be.false();
      new Quantity(1, 'g').equivalent(1).should.be.false();
    });
  });
});
