import should from 'should';
import { Quantity } from '../../../src/datatypes/quantity';
import { Date as CQLDate, DateTime } from '../../../src/datatypes/datetime';
import setup from '../../setup';
import {
  MAX_INT_VALUE,
  MAX_LONG_VALUE,
  MIN_INT_VALUE,
  MIN_LONG_VALUE
} from '../../../src/util/limits';
import {
  MAX_DATE_VALUE,
  MAX_DATETIME_VALUE,
  MAX_TIME_VALUE,
  MIN_DATE_VALUE,
  MIN_DATETIME_VALUE,
  MIN_TIME_VALUE
} from '../../../src/datatypes/datetime';
import { Decimal, MAX_DECIMAL_VALUE, MIN_DECIMAL_VALUE } from '../../../src/datatypes/decimal';

const data = require('./data');

const validateQuantity = function (
  object: any,
  expectedValue: number | Decimal,
  expectedUnit: string
) {
  object.isQuantity.should.be.true();
  const q = new Quantity(expectedValue, expectedUnit);
  q.equals(object).should.be.true('Expected ' + object + ' to equal ' + q);
};

describe('Add', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should add two numbers', async function () {
    (await this.onePlusTwo.exec(this.ctx)).should.equal(3);
  });

  it('should add multiple numbers', async function () {
    (await this.addMultiple.exec(this.ctx)).should.equal(55);
  });

  it('should add variables', async function () {
    (await this.addVariables.exec(this.ctx)).should.equal(21);
  });

  it('should add two longs', async function () {
    (await this.onePlusTwoLong.exec(this.ctx)).should.equal(3n);
  });

  it('should add integer and long', async function () {
    (await this.onePlusTwoMixed.exec(this.ctx)).should.equal(3n);
  });

  it('should add long and integer', async function () {
    (await this.onePlusTwoReverseMixed.exec(this.ctx)).should.equal(3n);
  });

  it('should add Time/Quantity', async function () {
    (await this.addTime.exec(this.ctx)).isTime().should.be.true();
  });

  it('should add uncertainty and uncertainty', async function () {
    const result = await this.addUncertainties.exec(this.ctx);
    result.low.should.equal(6);
    result.high.should.equal(30);
  });

  it('should add uncertainty and number', async function () {
    const result = await this.addUncertaintyAndNumber.exec(this.ctx);
    result.low.should.equal(5);
    result.high.should.equal(17);
  });

  it('should add number and uncertainty', async function () {
    const result = await this.addNumberAndUncertainty.exec(this.ctx);
    result.low.should.equal(10);
    result.high.should.equal(22);
  });

  it('should throw adding a UCUM month or year to a Date, DateTime or Time', async function () {
    await this.addUCUMMonthToDate.exec(this.ctx).should.be.rejectedWith(/'mo'.*month/);
    await this.addUCUMGregorianMonthToDate.exec(this.ctx).should.be.rejectedWith(/'mo_g'/);
    await this.addUCUMJulianYearToDate.exec(this.ctx).should.be.rejectedWith(/'a_j'.*year/);
    await this.addUCUMYearToDateTime.exec(this.ctx).should.be.rejectedWith(/'a'.*year/);
    await this.addUCUMYearToTime.exec(this.ctx).should.be.rejectedWith(/'a'/);
  });

  it('should add a UCUM week or day to a Date or DateTime', async function () {
    (await this.addUCUMWeekToDate.exec(this.ctx)).should.eql(new CQLDate(2014, 1, 8));
    const dateTime = await this.addUCUMDayToDateTime.exec(this.ctx);
    [dateTime.year, dateTime.month, dateTime.day, dateTime.hour].should.eql([2014, 1, 2, 10]);
  });

  it('should add a calendar month to a Date', async function () {
    (await this.addCalendarMonthToDate.exec(this.ctx)).should.eql(new CQLDate(2014, 2, 1));
  });
});

describe('Subtract', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should subtract two numbers', async function () {
    (await this.fiveMinusTwo.exec(this.ctx)).should.equal(3);
  });

  it('should subtract multiple numbers', async function () {
    (await this.subtractMultiple.exec(this.ctx)).should.equal(15);
  });

  it('should subtract variables', async function () {
    (await this.subtractVariables.exec(this.ctx)).should.equal(1);
  });

  it('should subtract two longs', async function () {
    (await this.fiveMinusTwoLong.exec(this.ctx)).should.equal(3n);
  });

  it('should subtract long from integer', async function () {
    (await this.fiveMinusTwoMixed.exec(this.ctx)).should.equal(3n);
  });

  it('should subtract integer from long', async function () {
    (await this.fiveMinusTwoReverseMixed.exec(this.ctx)).should.equal(3n);
  });

  it('should subtract uncertainty from uncertainty', async function () {
    const result = await this.subtractUncertainties.exec(this.ctx);
    result.low.should.equal(-6);
    result.high.should.equal(18);
  });

  it('should subtract number from uncertainty', async function () {
    const result = await this.subtractNumberFromUncertainty.exec(this.ctx);
    result.low.should.equal(1);
    result.high.should.equal(13);
  });

  it('should subtract uncertainty from number', async function () {
    const result = await this.subtractUncertaintyFromNumber.exec(this.ctx);
    result.low.should.equal(-8);
    result.high.should.equal(4);
  });

  it('should throw subtracting a UCUM month or year from a Date or DateTime', async function () {
    await this.subtractUCUMMonthFromDate.exec(this.ctx).should.be.rejectedWith(/'mo'.*month/);
    await this.subtractUCUMYearFromDateTime.exec(this.ctx).should.be.rejectedWith(/'a'.*year/);
  });

  it('should subtract a UCUM week from a Date', async function () {
    (await this.subtractUCUMWeekFromDate.exec(this.ctx)).should.eql(new CQLDate(2013, 12, 25));
  });

  it('should subtract a calendar year from a Date', async function () {
    (await this.subtractCalendarYearFromDate.exec(this.ctx)).should.eql(new CQLDate(2013, 1, 1));
  });
});

describe('Multiply', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should multiply two numbers', async function () {
    (await this.fiveTimesTwo.exec(this.ctx)).should.equal(10);
  });

  it('should multiply multiple numbers', async function () {
    (await this.multiplyMultiple.exec(this.ctx)).should.equal(120);
  });

  it('should multiply variables', async function () {
    (await this.multiplyVariables.exec(this.ctx)).should.equal(110);
  });

  it('should multiply two longs', async function () {
    (await this.fiveTimesTwoLong.exec(this.ctx)).should.equal(10n);
  });

  it('should multiply two integer by long', async function () {
    (await this.fiveTimesTwoMixed.exec(this.ctx)).should.equal(10n);
  });

  it('should multiply long by integer', async function () {
    (await this.fiveTimesTwoReverseMixed.exec(this.ctx)).should.equal(10n);
  });

  it('should multiply uncertainty and uncertainty', async function () {
    const result = await this.multiplyUncertainties.exec(this.ctx);
    result.low.should.equal(12);
    result.high.should.equal(252);
  });

  it('should multiply uncertainty and number', async function () {
    const result = await this.multiplyUncertaintyAndNumber.exec(this.ctx);
    result.low.should.equal(10);
    result.high.should.equal(70);
  });

  it('should multiply number and uncertainty', async function () {
    const result = await this.multiplyNumberAndUncertainty.exec(this.ctx);
    result.low.should.equal(20);
    result.high.should.equal(140);
  });
});

describe('Divide', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should divide two numbers', async function () {
    (await this.tenDividedByTwo.exec(this.ctx)).should.equalDecimal(5);
  });

  it("should divide two numbers that don't evenly divide", async function () {
    (await this.tenDividedByFour.exec(this.ctx)).should.equalDecimal(2.5);
  });

  it('should divide multiple numbers', async function () {
    (await this.divideMultiple.exec(this.ctx)).should.equalDecimal(5);
  });

  it('should divide variables', async function () {
    (await this.divideVariables.exec(this.ctx)).should.equalDecimal(25);
  });

  it('should divide two longs', async function () {
    // NOTE: Divide always returns a Decimal
    (await this.tenDividedByTwoLong.exec(this.ctx)).should.equalDecimal(5);
  });

  it('should divide integer by long', async function () {
    // NOTE: Divide always returns a Decimal
    (await this.tenDividedByTwoMixed.exec(this.ctx)).should.equalDecimal(5);
  });

  it('should divide long by integer', async function () {
    // NOTE: Divide always returns a Decimal
    (await this.tenDividedByTwoReverseMixed.exec(this.ctx)).should.equalDecimal(5);
  });

  it('should divide two longs with decimal result', async function () {
    (await this.tenDividedByFourLong.exec(this.ctx)).should.equalDecimal(2.5);
  });

  it('should divide integer by long with decimal result', async function () {
    (await this.tenDividedByFourMixed.exec(this.ctx)).should.equalDecimal(2.5);
  });

  it('should divide long by integer with decimal result', async function () {
    (await this.tenDividedByFourReverseMixed.exec(this.ctx)).should.equalDecimal(2.5);
  });

  it('should divide uncertainty by uncertainty', async function () {
    const result = await this.divideUncertainties.exec(this.ctx);
    result.low.should.equalDecimal('0.42857143'); // 6/14
    result.high.should.equalDecimal(9);
  });

  it('should divide uncertainty by number', async function () {
    const result = await this.divideUncertaintyByNumber.exec(this.ctx);
    result.low.should.equalDecimal(3);
    result.high.should.equalDecimal(9);
  });

  it('should divide number by uncertainty', async function () {
    const result = await this.divideNumberByUncertainty.exec(this.ctx);
    result.low.should.equalDecimal(2);
    result.high.should.equalDecimal(6);
  });
});

describe('Negate', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should negate a number', async function () {
    (await this.negativeOne.exec(this.ctx)).should.equal(-1);
  });

  it('should return null when negating minimum Integer', async function () {
    should(await this.negateMinInteger.exec(this.ctx)).be.null();
  });

  it('should negate a long', async function () {
    (await this.negativeOneLong.exec(this.ctx)).should.equal(-1n);
  });

  it('should return null when negating minimum Long', async function () {
    should(await this.negateMinLong.exec(this.ctx)).be.null();
  });
});

describe('MathPrecedence', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should follow order of operations', async function () {
    (await this.mixed.exec(this.ctx)).should.equalDecimal(46);
  });

  it('should allow parentheses to override order of operations', async function () {
    (await this.parenthetical.exec(this.ctx)).should.equalDecimal(-10);
  });
});

describe('Power', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to calculate the power of a number', async function () {
    (await this.pow.exec(this.ctx)).should.equalDecimal(81);
  });

  it('should be able to calculate the negative power of a number', async function () {
    (await this.negPow.exec(this.ctx)).should.equalDecimal(0.1);
  });

  it('should be able to calculate the power of a long', async function () {
    (await this.threeExpFourLong.exec(this.ctx)).should.equalDecimal(81);
  });

  it('should be able to calculate the long power of an integer', async function () {
    (await this.threeExpFourMixed.exec(this.ctx)).should.equalDecimal(81);
  });

  it('should be able to calculate the integer power of a long', async function () {
    (await this.threeExpFourReverseMixed.exec(this.ctx)).should.equalDecimal(81);
  });

  it('should be able to calculate the negative power of a long', async function () {
    (await this.tenLongExpNegativeOneLong.exec(this.ctx)).should.equalDecimal(0.1);
  });

  it('should return null when a long power exponent is too large (beyond max Long value)', async function () {
    should(await this.twoLongExpMaxLong.exec(this.ctx)).be.null();
  });

  it('should return an infinitesimally small number when the exponent is the minimum Long value', async function () {
    (await this.twoLongExpMinLong.exec(this.ctx)).should.equalDecimal(0.0);
  });

  it('should normalize Decimal power results at the ELM boundary', async function () {
    (await this.decimalPowerNeedsNormalization.exec(this.ctx)).should.equalDecimal('1.52415788');
  });

  it('should return null for Decimal powers that cannot be represented', async function () {
    should(await this.negativeFractionalPower.exec(this.ctx)).be.null();
    should(await this.zeroNegativePower.exec(this.ctx)).be.null();
  });
});

describe('MinValue', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('of Integer should return minimum representable Integer value', async function () {
    const minIntegerValue = -2147483648;
    const minIntegerStringValue = '-2147483648';
    const minIntegerResult = await this.minInteger.exec(this.ctx);
    minIntegerResult.should.equal(minIntegerValue);
    String(minIntegerResult).should.equal(minIntegerStringValue);
  });

  it('of Long should return exact minimum representable Long value', async function () {
    const minLongValue = -9223372036854775808n;
    const minLongStringValue = '-9223372036854775808';
    const minLongResult = await this.minLong.exec(this.ctx);
    minLongResult.should.equal(minLongValue);
    String(minLongResult).should.equal(minLongStringValue);
  });

  it('of Decimal should return exact minimum representable Decimal value', async function () {
    const minDecimalStringValue = '-99999999999999999999.99999999';
    const minDecimalValue = Decimal.from(minDecimalStringValue);
    const minDecimalResult = await this.minDecimal.exec(this.ctx);
    minDecimalResult.should.equalDecimal(minDecimalValue);
    minDecimalResult.toString().should.equal(minDecimalStringValue);
  });

  it('of DateTime should return minimum representable DateTime value', async function () {
    const dateTimeResult = await this.minDateTime.exec(this.ctx);
    dateTimeResult.year.should.equal(1);
    dateTimeResult.month.should.equal(1);
    dateTimeResult.day.should.equal(1);
    dateTimeResult.hour.should.equal(0);
    dateTimeResult.minute.should.equal(0);
    dateTimeResult.second.should.equal(0);
    dateTimeResult.millisecond.should.equal(0);
  });

  it('of Time should return minimum representable Time value', async function () {
    const timeResult = await this.minTime.exec(this.ctx);
    timeResult.hour.should.equal(0);
    timeResult.minute.should.equal(0);
    timeResult.second.should.equal(0);
    timeResult.millisecond.should.equal(0);
  });

  it('of types other than Integer/Decimal/DateTime/Time should throw an error', async function () {
    return this.minWrongType.exec(this.ctx).should.be.rejected();
  });
});

describe('MaxValue', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('of Integer should return maximum representable Integer value', async function () {
    const maxIntegerValue = 2147483647;
    const maxIntegerStringValue = '2147483647';
    const maxIntegerResult = await this.maxInteger.exec(this.ctx);
    maxIntegerResult.should.equal(maxIntegerValue);
    String(maxIntegerResult).should.equal(maxIntegerStringValue);
  });

  it('of Long should return exact maximum representable Long value', async function () {
    const maxLongValue = 9223372036854775807n;
    const maxLongStringValue = '9223372036854775807';
    const maxLongResult = await this.maxLong.exec(this.ctx);
    maxLongResult.should.equal(maxLongValue);
    String(maxLongResult).should.equal(maxLongStringValue);
  });

  it('of Decimal should return exact maximum representable Decimal value', async function () {
    const maxDecimalStringValue = '99999999999999999999.99999999';
    const maxDecimalValue = Decimal.from(maxDecimalStringValue);
    const maxDecimalResult = await this.maxDecimal.exec(this.ctx);
    maxDecimalResult.should.equalDecimal(maxDecimalValue);
    maxDecimalResult.toString().should.equal(maxDecimalStringValue);
  });

  it('of DateTime should return maximum representable DateTime value', async function () {
    const dateTimeResult = await this.maxDateTime.exec(this.ctx);
    dateTimeResult.year.should.equal(9999);
    dateTimeResult.month.should.equal(12);
    dateTimeResult.day.should.equal(31);
    dateTimeResult.hour.should.equal(23);
    dateTimeResult.minute.should.equal(59);
    dateTimeResult.second.should.equal(59);
    dateTimeResult.millisecond.should.equal(999);
  });

  it('of DateTime should work with different execution timezoneOffsets', async function () {
    this.ctx.executionDateTime.timezoneOffset = -4.0;
    const dateTimeResult = await this.maxDateTime.exec(this.ctx);
    dateTimeResult.year.should.equal(9999);
    dateTimeResult.month.should.equal(12);
    dateTimeResult.day.should.equal(31);
    dateTimeResult.hour.should.equal(23);
    dateTimeResult.minute.should.equal(59);
    dateTimeResult.second.should.equal(59);
    dateTimeResult.millisecond.should.equal(999);
    dateTimeResult.timezoneOffset.should.equal(-4.0);
  });

  it('of Time should return maximum representable Time value', async function () {
    const timeResult = await this.maxTime.exec(this.ctx);
    timeResult.hour.should.equal(23);
    timeResult.minute.should.equal(59);
    timeResult.second.should.equal(59);
    timeResult.millisecond.should.equal(999);
  });

  it('of types other than Integer/Decimal/DateTime/Time should throw an error', async function () {
    return this.maxWrongType.exec(this.ctx).should.be.rejected();
  });
});

describe('HighBoundary', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should return the greatest possible Decimal boundaries at the requested precision', async function () {
    (await this.decimalEightPrecision.exec(this.ctx)).should.equalDecimal('1.58750000');
    (await this.minimalDecimalFivePrecision.exec(this.ctx)).should.equalDecimal('1.15000');
    (await this.fullDecimalFivePrecision.exec(this.ctx)).should.equalDecimal('1.58795');
  });

  it('should return the greatest possible Decimal boundaries with trailing zero on input', async function () {
    (await this.decimalTrailingZeroFivePrecision.exec(this.ctx)).should.equalDecimal('1.05000');
  });

  it('should return the greatest possible Date boundaries', async function () {
    (await this.dateYearPrecision.exec(this.ctx)).should.eql(new CQLDate(2014));
    (await this.dateMonthPrecision.exec(this.ctx)).should.eql(new CQLDate(2014, 12));
    (await this.dateDayPrecision.exec(this.ctx)).should.eql(new CQLDate(2014, 12, 31));
  });

  it('should return the greatest possible DateTime boundaries', async function () {
    (await this.dateTimeYearPrecision.exec(this.ctx)).should.eql(new DateTime(2014));
    (await this.dateTimeMonthPrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1));
    (await this.dateTimeDayPrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1, 1));
    (await this.dateTimeHourPrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1, 1, 8));
    (await this.dateTimeMinutePrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1, 1, 8, 59));
    (await this.dateTimeSecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(2014, 1, 1, 8, 59, 59)
    );
    (await this.dateTimeMillisecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(2014, 1, 1, 8, 59, 59, 999)
    );
  });

  it('should return the greatest possible Time boundaries', async function () {
    (await this.timeHourPrecision.exec(this.ctx)).should.eql(new DateTime(0, 1, 1, 10).getTime());
    (await this.timeMinutePrecision.exec(this.ctx)).should.eql(
      new DateTime(0, 1, 1, 10, 30).getTime()
    );
    (await this.timeSecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(0, 1, 1, 10, 30, 59).getTime()
    );
    (await this.timeMillisecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(0, 1, 1, 10, 30, 59, 999).getTime()
    );
  });

  it('should return null for Decimal precision greater than supported precision', async function () {
    should(await this.decimalPrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null Decimal input', async function () {
    should(await this.nullDecimal.exec(this.ctx)).be.null();
  });

  it('should return null for Date precision greater than supported precision', async function () {
    should(await this.datePrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null Date input', async function () {
    should(await this.nullDate.exec(this.ctx)).be.null();
  });

  it('should return null for DateTime precision greater than supported precision', async function () {
    should(await this.dateTimePrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null DateTime input', async function () {
    should(await this.nullDateTime.exec(this.ctx)).be.null();
  });

  it('should return null for Time precision greater than supported precision', async function () {
    should(await this.timePrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null Time input', async function () {
    should(await this.nullTime.exec(this.ctx)).be.null();
  });
});

describe('LowBoundary', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should return the least possible Decimal boundaries', async function () {
    (await this.decimalEightPrecision.exec(this.ctx)).should.equalDecimal('1.58650000');
    (await this.minimalDecimalFivePrecision.exec(this.ctx)).should.equalDecimal('0.95000');
    (await this.fullDecimalFivePrecision.exec(this.ctx)).should.equalDecimal('1.58794');
  });

  it('should return the least possible Date boundaries', async function () {
    (await this.dateYearPrecision.exec(this.ctx)).should.eql(new CQLDate(2014));
    (await this.dateMonthPrecision.exec(this.ctx)).should.eql(new CQLDate(2014, 1));
    (await this.dateDayPrecision.exec(this.ctx)).should.eql(new CQLDate(2014, 1, 1));
  });

  it('should return the least possible DateTime boundaries', async function () {
    (await this.dateTimeYearPrecision.exec(this.ctx)).should.eql(new DateTime(2014));
    (await this.dateTimeMonthPrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1));
    (await this.dateTimeDayPrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1, 1));
    (await this.dateTimeHourPrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1, 1, 8));
    (await this.dateTimeMinutePrecision.exec(this.ctx)).should.eql(new DateTime(2014, 1, 1, 8, 0));
    (await this.dateTimeSecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(2014, 1, 1, 8, 0, 0)
    );
    (await this.dateTimeMillisecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(2014, 1, 1, 8, 0, 0, 0)
    );
  });

  it('should return the least possible Time boundaries', async function () {
    (await this.timeHourPrecision.exec(this.ctx)).should.eql(new DateTime(0, 1, 1, 10).getTime());
    (await this.timeMinutePrecision.exec(this.ctx)).should.eql(
      new DateTime(0, 1, 1, 10, 30).getTime()
    );
    (await this.timeSecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(0, 1, 1, 10, 30, 0).getTime()
    );
    (await this.timeMillisecondPrecision.exec(this.ctx)).should.eql(
      new DateTime(0, 1, 1, 10, 30, 0, 0).getTime()
    );
  });

  it('should return null for Decimal precision greater than supported precision', async function () {
    should(await this.decimalPrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null Decimal input', async function () {
    should(await this.nullDecimal.exec(this.ctx)).be.null();
  });

  it('should return null for Date precision greater than supported precision', async function () {
    should(await this.datePrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null Date input', async function () {
    should(await this.nullDate.exec(this.ctx)).be.null();
  });

  it('should return null for DateTime precision greater than supported precision', async function () {
    should(await this.dateTimePrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null DateTime input', async function () {
    should(await this.nullDateTime.exec(this.ctx)).be.null();
  });

  it('should return null for Time precision greater than supported precision', async function () {
    should(await this.timePrecisionTooHigh.exec(this.ctx)).be.null();
  });

  it('should return null for null Time input', async function () {
    should(await this.nullTime.exec(this.ctx)).be.null();
  });
});

describe('TruncatedDivide', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to return just the integer portion of a division', async function () {
    (await this.trunc.exec(this.ctx)).should.equal(3);
    (await this.even.exec(this.ctx)).should.equal(3);
  });

  it('should be able to return just the long portion of a division', async function () {
    (await this.tenDivThreeLong.exec(this.ctx)).should.equal(3n);
  });

  it('should be able to return just the long portion of a dividing an integer by a long', async function () {
    (await this.tenDivThreeMixed.exec(this.ctx)).should.equal(3n);
  });

  it('should be able to return just the long portion of a dividing a long by an integer', async function () {
    (await this.tenDivThreeReverseMixed.exec(this.ctx)).should.equal(3n);
  });

  it('should truncate quantity division results', async function () {
    validateQuantity(await this.quantityTruncatedDivide.exec(this.ctx), 5, '1');
  });

  it('should truncate Decimal division results', async function () {
    (await this.truncatedDivideDecimalJustAboveOne.exec(this.ctx)).should.equalDecimal(1);
  });

  it('should provide precise results above JS safe numbers', async function () {
    (await this.truncatedDivideLargePositiveDecimal.exec(this.ctx)).should.equalDecimal(
      '9007199254740993.0'
    );
    validateQuantity(
      await this.truncatedDivideLargePositiveQuantity.exec(this.ctx),
      Decimal.from('9007199254740993.0'),
      '1'
    );
  });

  it('should truncate before rounding the quotient', async function () {
    (await this.truncatedDivideDecimalJustBelowOne.exec(this.ctx)).should.equalDecimal(0);
    validateQuantity(await this.truncatedDivideQuantityJustBelowOne.exec(this.ctx), 0, '1');
  });
});

describe('Truncate', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to return the integer portion of a number', async function () {
    (await this.trunc.exec(this.ctx)).should.equal(10);
    (await this.even.exec(this.ctx)).should.equal(10);
  });

  it('should be able to return the long portion of a number', async function () {
    // NOTE: Truncate returns an integer (not specified to return a Long)
    (await this.truncTenLong.exec(this.ctx)).should.equal(10);
  });

  it('should return null when the result is outside the Integer range', async function () {
    should(await this.truncateOverflow.exec(this.ctx)).be.null();
  });
});

describe('Floor', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to round down to the closest integer', async function () {
    (await this.flr.exec(this.ctx)).should.equal(10);
    (await this.even.exec(this.ctx)).should.equal(10);
    // NOTE: Floor returns an Integer (not specified to return a Long)
    (await this.floorTenLong.exec(this.ctx)).should.equal(10);
  });

  it('should return null when the result is outside the Integer range', async function () {
    should(await this.floorUnderflow.exec(this.ctx)).be.null();
  });
});

describe('Ceiling', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to round up to the closest integer', async function () {
    (await this.ceil.exec(this.ctx)).should.equal(11);
    (await this.even.exec(this.ctx)).should.equal(10);
    // Note: Ceiling returns an Integer (not specified to return a Long)
    (await this.ceilTenLong.exec(this.ctx)).should.equal(10);
  });

  it('should return null when the result is outside the Integer range', async function () {
    should(await this.ceilingOverflow.exec(this.ctx)).be.null();
  });
});

describe('Ln', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to return the natural log of a number', async function () {
    (await this.ln.exec(this.ctx)).should.equalDecimal('1.38629436'); // 1.3862943611198906 to 8 decimal places
  });

  it('should be able to return the natural log of a long', async function () {
    (await this.lnFourLong.exec(this.ctx)).should.equalDecimal('1.38629436');
  });
});

describe('Log', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to return the log of a number based on an arbitrary base value', async function () {
    (await this.log.exec(this.ctx)).should.equalDecimal(0.25);
  });

  it('should be able to return the log of a long based on an arbitrary base value', async function () {
    (await this.logLong.exec(this.ctx)).should.equalDecimal(0.25);
  });
});

describe('Modulo', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to return the remainder of a division', async function () {
    (await this.mod.exec(this.ctx)).should.equal(1);
  });

  it('should return null for Integer modulo by zero', async function () {
    should(await this.threeModZero.exec(this.ctx)).be.null();
  });

  it('should be able to return the long remainder of a division', async function () {
    (await this.threeModTwoLong.exec(this.ctx)).should.equal(1n);
  });

  it('should be able to return the long remainder of a dividing an integer by a long', async function () {
    (await this.threeModTwoMixed.exec(this.ctx)).should.equal(1n);
  });

  it('should be able to return the long remainder of a dividing a long by an integer', async function () {
    (await this.threeModTwoReverseMixed.exec(this.ctx)).should.equal(1n);
  });

  it('should return null for Long modulo by zero', async function () {
    should(await this.threeModZeroLong.exec(this.ctx)).be.null();
  });

  it('should return null for Decimal modulo by zero', async function () {
    should(await this.threeModZeroDecimal.exec(this.ctx)).be.null();
  });
});

describe('Abs', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to return the absolute value of a positive number', async function () {
    (await this.pos.exec(this.ctx)).should.equal(10);
  });
  it('should be able to return the absolute value of a negative number', async function () {
    (await this.neg.exec(this.ctx)).should.equal(10);
  });
  it('should be able to return the absolute value of 0', async function () {
    (await this.zero.exec(this.ctx)).should.equal(0);
  });
  it('should return null for absolute value of minimum Integer', async function () {
    should(await this.absMinInteger.exec(this.ctx)).be.null();
  });
  it('should be able to return the absolute value of a negative long', async function () {
    (await this.absNegTenLong.exec(this.ctx)).should.equal(10n);
  });
  it('should return null for absolute value of minimum Long', async function () {
    should(await this.absMinLong.exec(this.ctx)).be.null();
  });
});

describe('Round', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to round a number up or down to the closest integer value', async function () {
    (await this.up.exec(this.ctx)).should.equalDecimal(5);
    (await this.down.exec(this.ctx)).should.equalDecimal(4);
  });
  it('should be able to round a number up or down to the closest decimal place ', async function () {
    (await this.up_percent.exec(this.ctx)).should.equalDecimal(4.6);
    (await this.down_percent.exec(this.ctx)).should.equalDecimal(4.4);
  });

  it('should round negative exact-half values toward nearest whole number', async function () {
    (await this.negativeHalf.exec(this.ctx)).should.equalDecimal(-1);
    (await this.negativeOnePointFive.exec(this.ctx)).should.equalDecimal(-2);
  });

  it('should treat omitted or null precision as 0 precision', async function () {
    (await this.roundPositiveHalfOmittedPrecision.exec(this.ctx)).should.equalDecimal(2.0);
    (await this.roundPositiveHalfNullPrecision.exec(this.ctx)).should.equalDecimal(2.0);
    (await this.roundPositiveHalfZeroPrecision.exec(this.ctx)).should.equalDecimal(2.0);

    (await this.roundNegativeHalfOmittedPrecision.exec(this.ctx)).should.equalDecimal(-2.0);
    (await this.roundNegativeHalfNullPrecision.exec(this.ctx)).should.equalDecimal(-2.0);
    (await this.roundNegativeHalfZeroPrecision.exec(this.ctx)).should.equalDecimal(-2.0);
  });
});

describe('Successor', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to get Integer Successor', async function () {
    (await this.is.exec(this.ctx)).should.equal(3);
  });

  it('should be able to get Long Successor', async function () {
    (await this.ls.exec(this.ctx)).should.equal(3n);
  });

  it('should be able to get Decimal Successor', async function () {
    // successor of 2.2
    (await this.rs.exec(this.ctx)).should.equalDecimal(2.3);
  });

  it('should return null for Successor greater than Integer Max value', async function () {
    should(await this.ofr.exec(this.ctx)).be.null();
  });

  it('should be able to get Date Successor for year', async function () {
    const dp = await this.y_date.exec(this.ctx);
    dp.year.should.equal(2016);
    should.not.exist(dp.month);
    should.not.exist(dp.day);
    should.not.exist(dp.hour);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Successor for year,month', async function () {
    const dp = await this.ym_date.exec(this.ctx);
    dp.year.should.equal(2015);
    dp.month.should.equal(2);
    should.not.exist(dp.day);
    should.not.exist(dp.hour);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Successor for year,month,day', async function () {
    const dp = await this.ymd_date.exec(this.ctx);
    dp.year.should.equal(2015);
    dp.month.should.equal(1);
    dp.day.should.equal(2);
    should.not.exist(dp.hour);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Successor for year,month,day,hour', async function () {
    const dp = await this.ymdh_date.exec(this.ctx);
    dp.year.should.equal(2015);
    dp.month.should.equal(1);
    dp.day.should.equal(1);
    dp.hour.should.equal(1);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Successor for year,month,day,hour,minute', async function () {
    const dp = await this.ymdhm_date.exec(this.ctx);
    dp.year.should.equal(2015);
    dp.month.should.equal(1);
    dp.day.should.equal(1);
    dp.hour.should.equal(0);
    dp.minute.should.equal(1);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Successor for year,month,day,hour,minute,seconds', async function () {
    const dp = await this.ymdhms_date.exec(this.ctx);
    dp.year.should.equal(2015);
    dp.month.should.equal(1);
    dp.day.should.equal(1);
    dp.hour.should.equal(0);
    dp.minute.should.equal(0);
    dp.second.should.equal(1);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Successor for year,month,day,hour,minute,seconds,milliseconds', async function () {
    const dp = await this.ymdhmsm_date.exec(this.ctx);
    dp.year.should.equal(2015);
    dp.month.should.equal(1);
    dp.day.should.equal(1);
    dp.hour.should.equal(0);
    dp.minute.should.equal(0);
    dp.second.should.equal(0);
    dp.millisecond.should.equal(1);
  });

  it('should return null when attempting to get the Successor of the maximum allowed date', async function () {
    should(await this.max_date.exec(this.ctx)).be.null();
  });
});

describe('Predecessor', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to get Integer Predecessor', async function () {
    (await this.is.exec(this.ctx)).should.equal(1);
  });

  it('should be able to get Long Predecessor', async function () {
    (await this.ls.exec(this.ctx)).should.equal(1n);
  });

  it('should be able to get Decimal Predecessor', async function () {
    // Rs: predecessor of 2.2
    (await this.rs.exec(this.ctx)).should.equalDecimal('2.1');
  });

  it('should return null for Predecessor greater than Integer Max value', async function () {
    should(await this.ufr.exec(this.ctx)).be.null();
  });

  it('should be able to get Date Predecessor for year', async function () {
    const dp = await this.y_date.exec(this.ctx);
    dp.year.should.equal(2014);
    should.not.exist(dp.month);
    should.not.exist(dp.day);
    should.not.exist(dp.hour);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Predecessor for year,month', async function () {
    const dp = await this.ym_date.exec(this.ctx);
    dp.year.should.equal(2014);
    dp.month.should.equal(12);
    should.not.exist(dp.day);
    should.not.exist(dp.hour);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Predecessor for year,month,day', async function () {
    const dp = await this.ymd_date.exec(this.ctx);
    dp.year.should.equal(2014);
    dp.month.should.equal(12);
    dp.day.should.equal(31);
    should.not.exist(dp.hour);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });
  it('should be able to get Date Predecessor for year,month,day,hour', async function () {
    const dp = await this.ymdh_date.exec(this.ctx);
    dp.year.should.equal(2014);
    dp.month.should.equal(12);
    dp.day.should.equal(31);
    dp.hour.should.equal(23);
    should.not.exist(dp.minute);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Predecessor for year,month,day,hour,minute', async function () {
    const dp = await this.ymdhm_date.exec(this.ctx);
    dp.year.should.equal(2014);
    dp.month.should.equal(12);
    dp.day.should.equal(31);
    dp.hour.should.equal(23);
    dp.minute.should.equal(59);
    should.not.exist(dp.second);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Predecessor for year,month,day,hour,minute,seconds', async function () {
    const dp = await this.ymdhms_date.exec(this.ctx);
    dp.year.should.equal(2014);
    dp.month.should.equal(12);
    dp.day.should.equal(31);
    dp.hour.should.equal(23);
    dp.minute.should.equal(59);
    dp.second.should.equal(59);
    should.not.exist(dp.millisecond);
  });

  it('should be able to get Date Predecessor for year,month,day,hour,minute,seconds,milliseconds', async function () {
    const dp = await this.ymdhmsm_date.exec(this.ctx);
    dp.year.should.equal(2014);
    dp.month.should.equal(12);
    dp.day.should.equal(31);
    dp.hour.should.equal(23);
    dp.minute.should.equal(59);
    dp.millisecond.should.equal(999);
  });

  it('should return null when attempting to get the Predecessor of the minimum allowed date', async function () {
    should(await this.min_date.exec(this.ctx)).be.null();
  });
});

describe('Quantity', () => {
  beforeEach(function () {
    setup(this, data);
  });

  it('should be able to perform Quantity Addition', async function () {
    validateQuantity(await this.add_q_q.exec(this.ctx), 20, 'days');
    const adq = await this.add_d_q.exec(this.ctx);
    adq.isDateTime.should.be.true();
    adq.year.should.equal(2000);
    adq.month.should.equal(1);
    adq.day.should.equal(11);
    validateQuantity(await this.add_q_q_diff.exec(this.ctx), 10 + 10 / (24 * 60), 'days');
  });

  it('should be able to perform Quantity Subtraction', async function () {
    validateQuantity(await this.sub_q_q.exec(this.ctx), 0, 'days');
    const sdq = await this.sub_d_q.exec(this.ctx);
    sdq.isDateTime.should.be.true();
    sdq.year.should.equal(1999);
    sdq.month.should.equal(12);
    sdq.day.should.equal(22);
    validateQuantity(await this.sub_q_q_diff.exec(this.ctx), 10 - 10 / (24 * 60), 'days');
  });

  it('should be able to perform Quantity Division', async function () {
    validateQuantity(await this.div_q_d.exec(this.ctx), 5, 'days');
    validateQuantity(await this.div_q_q.exec(this.ctx), 1, '1');
  });

  it('should be able to perform Quantity Multiplication', async function () {
    // decimal to quantity multiplication results in decimal value only
    validateQuantity(await this.mul_d_q.exec(this.ctx), 20, 'days');
    validateQuantity(await this.mul_q_d.exec(this.ctx), 20, 'days');
    validateQuantity(await this.mul_q_q.exec(this.ctx), 20, 'm2');
    validateQuantity(await this.mul_q_q_diff.exec(this.ctx), 20, 'm/d');
  });

  it('should be able to perform Quantity Absolution', async function () {
    const q = await this.abs.exec(this.ctx);
    q.value.should.equalDecimal(10);
    q.unit.should.equal('days');
  });

  it('should be able to perform Quantity Negation', async function () {
    const q = await this.neg.exec(this.ctx);
    q.value.should.equalDecimal(-10);
    q.unit.should.equal('days');
  });

  it('should be able to perform ucum multiplication in cql', async function () {
    (await this.multiplyUcum.exec(this.ctx)).should.be.true();
  });

  it('should be able to perform ucum division in cql', async function () {
    (await this.divideUcum.exec(this.ctx)).should.be.true();
  });

  it('should be able to perform ucum addition in cql', async function () {
    (await this.addUcum.exec(this.ctx)).should.be.true();
  });

  it('should be able to perform ucum subtraction in cql', async function () {
    (await this.subtractUcum.exec(this.ctx)).should.be.true();
  });
});

describe('OutOfBounds', () => {
  beforeEach(function () {
    setup(this, data);
  });

  describe('Integer', () => {
    it('should return null for Add overflow', async function () {
      should(await this.integerAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.integerAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      should(await this.integerAddNearOverflow.exec(this.ctx)).equal(MAX_INT_VALUE);
    });

    it('should return value for Add near underflow', async function () {
      should(await this.integerAddNearUnderflow.exec(this.ctx)).equal(MIN_INT_VALUE);
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.integerSubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.integerSubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      should(await this.integerSubtractNearOverflow.exec(this.ctx)).equal(MAX_INT_VALUE);
    });

    it('should return value for Subtract near underflow', async function () {
      should(await this.integerSubtractNearUnderflow.exec(this.ctx)).equal(MIN_INT_VALUE);
    });

    it('should return null for Multiply overflow', async function () {
      should(await this.integerMultiplyOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Multiply underflow', async function () {
      should(await this.integerMultiplyUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Multiply near overflow', async function () {
      should(await this.integerMultiplyNearOverflow.exec(this.ctx)).equal(MAX_INT_VALUE);
    });

    it('should return value for Multiply near underflow', async function () {
      should(await this.integerMultiplyNearUnderflow.exec(this.ctx)).equal(MIN_INT_VALUE);
    });

    it('should return null for Divide overflow', async function () {
      should(await this.integerDivideOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Divide underflow', async function () {
      should(await this.integerDivideUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Divide near overflow', async function () {
      // not really near overflow, but more than max integer and near JavaScript max safe number
      should(await this.integerDivideNearOverflow.exec(this.ctx)).equalDecimal(8589934588000000);
    });

    it('should return value for Divide near underflow', async function () {
      // not really near underflow, but less than min integer and near JavaScript min safe number
      should(await this.integerDivideNearUnderflow.exec(this.ctx)).equalDecimal(-8589934592000000);
    });

    it('should return null for Divide By Zero', async function () {
      should(await this.integerDivideByZero.exec(this.ctx)).be.null();
    });

    it('should return null for Power overflow', async function () {
      should(await this.integerPowerOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Power underflow', async function () {
      should(await this.integerPowerUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Power near overflow', async function () {
      should(await this.integerPowerNearOverflow.exec(this.ctx)).equalDecimal(MAX_INT_VALUE);
    });

    it('should return value for Power near underflow', async function () {
      should(await this.integerPowerNearUnderflow.exec(this.ctx)).equalDecimal(MIN_INT_VALUE);
    });

    it('should return null for successor overflow', async function () {
      should(await this.integerSuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.integerPredecessorUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for successor near overflow', async function () {
      should(await this.integerSuccessorNearOverflow.exec(this.ctx)).equal(MAX_INT_VALUE);
    });

    it('should return null for predecessor near underflow', async function () {
      should(await this.integerPredecessorNearUnderflow.exec(this.ctx)).equal(MIN_INT_VALUE);
    });
  });

  describe('Long', () => {
    it('should return null for Add overflow', async function () {
      should(await this.longAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.longAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      should(await this.longAddNearOverflow.exec(this.ctx)).equal(MAX_LONG_VALUE);
    });

    it('should return value for Add near underflow', async function () {
      should(await this.longAddNearUnderflow.exec(this.ctx)).equal(MIN_LONG_VALUE);
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.longSubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.longSubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      should(await this.longSubtractNearOverflow.exec(this.ctx)).equal(MAX_LONG_VALUE);
    });

    it('should return value for Subtract near underflow', async function () {
      should(await this.longSubtractNearUnderflow.exec(this.ctx)).equal(MIN_LONG_VALUE);
    });

    it('should return null for Multiply overflow', async function () {
      should(await this.longMultiplyOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Multiply underflow', async function () {
      should(await this.longMultiplyUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Multiply near overflow', async function () {
      should(await this.longMultiplyNearOverflow.exec(this.ctx)).equal(MAX_LONG_VALUE);
    });

    it('should return value for Multiply near underflow', async function () {
      should(await this.longMultiplyNearUnderflow.exec(this.ctx)).equal(MIN_LONG_VALUE);
    });

    it('should return null for Divide overflow', async function () {
      should(await this.longDivideOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Divide underflow', async function () {
      should(await this.longDivideUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Divide near overflow', async function () {
      // not really near overflow, but near JavaScript max safe number
      // note that all division in CQL (except truncated division) is really decimal division
      // note also that MAX_LONG_VALUE is (2^63)-1,
      // 9223372036854775807 = 7^2 * 73 * 127 * 337 * 92737 * 649657
      should(await this.longDivideNearOverflow.exec(this.ctx)).equalDecimal(99457304386111n);
    });

    it('should return value for Divide near underflow', async function () {
      // not really near underflow, but near JavaScript min safe number
      should(await this.longDivideNearUnderflow.exec(this.ctx)).equalDecimal(-9007199254740992n);
    });

    it('should return null for Divide By Zero', async function () {
      should(await this.longDivideByZero.exec(this.ctx)).be.null();
    });

    it('should return null for Power overflow', async function () {
      should(await this.longPowerOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Power underflow', async function () {
      should(await this.longPowerUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Power near overflow', async function () {
      should(await this.longPowerNearOverflow.exec(this.ctx)).equalDecimal(MAX_LONG_VALUE);
    });

    it('should return value for Power near underflow', async function () {
      should(await this.longPowerNearUnderflow.exec(this.ctx)).equalDecimal(MIN_LONG_VALUE);
    });

    it('should return null for successor overflow', async function () {
      should(await this.longSuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.longPredecessorUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for successor near overflow', async function () {
      should(await this.longSuccessorNearOverflow.exec(this.ctx)).equal(MAX_LONG_VALUE);
    });

    it('should return value for predecessor near underflow', async function () {
      should(await this.longPredecessorNearUnderflow.exec(this.ctx)).equal(MIN_LONG_VALUE);
    });
  });

  describe('Decimal', () => {
    it('should return null for Add overflow', async function () {
      should(await this.decimalAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.decimalAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      should(await this.decimalAddNearOverflow.exec(this.ctx)).eql(MAX_DECIMAL_VALUE);
    });

    it('should return value for Add near underflow', async function () {
      should(await this.decimalAddNearUnderflow.exec(this.ctx)).eql(MIN_DECIMAL_VALUE);
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.decimalSubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.decimalSubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      should(await this.decimalSubtractNearOverflow.exec(this.ctx)).eql(MAX_DECIMAL_VALUE);
    });

    it('should return value for Subtract near underflow', async function () {
      should(await this.decimalSubtractNearUnderflow.exec(this.ctx)).eql(MIN_DECIMAL_VALUE);
    });

    it('should return null for Multiply overflow', async function () {
      should(await this.decimalMultiplyOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Multiply underflow', async function () {
      should(await this.decimalMultiplyUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Multiply near overflow', async function () {
      should(await this.decimalMultiplyNearOverflow.exec(this.ctx)).eql(MAX_DECIMAL_VALUE);
    });

    it('should return value for Multiply near underflow', async function () {
      should(await this.decimalMultiplyNearUnderflow.exec(this.ctx)).eql(MIN_DECIMAL_VALUE);
    });

    it('should return null for Divide overflow', async function () {
      should(await this.decimalDivideOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Divide underflow', async function () {
      should(await this.decimalDivideUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Divide near overflow', async function () {
      should(await this.decimalDivideNearOverflow.exec(this.ctx)).eql(MAX_DECIMAL_VALUE);
    });

    it('should return value for Divide near underflow', async function () {
      should(await this.decimalDivideNearUnderflow.exec(this.ctx)).eql(MIN_DECIMAL_VALUE);
    });

    it('should return null for Divide By Zero', async function () {
      should(await this.decimalDivideByZero.exec(this.ctx)).be.null();
    });

    it('should return null for Power overflow', async function () {
      should(await this.decimalPowerOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Power underflow', async function () {
      should(await this.decimalPowerUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Power near overflow', async function () {
      should(await this.decimalPowerNearOverflow.exec(this.ctx)).eql(MAX_DECIMAL_VALUE);
    });

    it('should return value for Power near underflow', async function () {
      should(await this.decimalPowerNearUnderflow.exec(this.ctx)).eql(MIN_DECIMAL_VALUE);
    });

    it('should return null for successor overflow', async function () {
      should(await this.decimalSuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.decimalPredecessorUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for successor near overflow', async function () {
      should(await this.decimalSuccessorNearOverflow.exec(this.ctx)).equalDecimal(
        MAX_DECIMAL_VALUE
      );
    });

    it('should return value for predecessor near underflow', async function () {
      should(await this.decimalPredecessorNearUnderflow.exec(this.ctx)).equalDecimal(
        MIN_DECIMAL_VALUE
      );
    });
  });

  describe('Quantity', () => {
    it('should return null for Add overflow', async function () {
      should(await this.quantityAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.quantityAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      const result = await this.quantityAddNearOverflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MAX_DECIMAL_VALUE, 'mm');
    });

    it('should return value for Add near underflow', async function () {
      const result = await this.quantityAddNearUnderflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MIN_DECIMAL_VALUE, 'mm');
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.quantitySubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.quantitySubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      const result = await this.quantitySubtractNearOverflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MAX_DECIMAL_VALUE, 'mm');
    });

    it('should return value for Subtract near underflow', async function () {
      const result = await this.quantitySubtractNearUnderflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MIN_DECIMAL_VALUE, 'mm');
    });

    it('should return null for Multiply overflow', async function () {
      should(await this.quantityMultiplyOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Multiply underflow', async function () {
      should(await this.quantityMultiplyUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Multiply near overflow', async function () {
      const result = await this.quantityMultiplyNearOverflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MAX_DECIMAL_VALUE, 'mm2');
    });

    it('should return value for Multiply near underflow', async function () {
      const result = await this.quantityMultiplyNearUnderflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MIN_DECIMAL_VALUE, 'mm2');
    });

    it('should return null for Divide overflow', async function () {
      should(await this.quantityDivideOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Divide underflow', async function () {
      should(await this.quantityDivideUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Divide near overflow', async function () {
      const result = await this.quantityDivideNearOverflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MAX_DECIMAL_VALUE, '1');
    });

    it('should return value for Divide near underflow', async function () {
      const result = await this.quantityDivideNearUnderflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MIN_DECIMAL_VALUE, '1');
    });

    it('should return null for Divide By Zero', async function () {
      should(await this.quantityDivideByZero.exec(this.ctx)).be.null();
    });

    it('should return null for successor overflow', async function () {
      should(await this.quantitySuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.quantityPredecessorUnderflow.exec(this.ctx)).be.null();
    });

    // NOTE: skipping successor/predecessor tests near overflow due to JS Number imprecision
    it('should return value for successor near overflow', async function () {
      const result = await this.quantitySuccessorNearOverflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MAX_DECIMAL_VALUE, 'mm');
    });

    it('should return value for predecessor near underflow', async function () {
      const result = await this.quantityPredecessorNearUnderflow.exec(this.ctx);
      should(result).not.be.null();
      validateQuantity(result, MIN_DECIMAL_VALUE, 'mm');
    });
  });

  describe('DateTime', () => {
    it('should return null for Add overflow', async function () {
      should(await this.dateTimeAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.dateTimeAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      should(await this.dateTimeAddNearOverflow.exec(this.ctx)).eql(MAX_DATETIME_VALUE);
    });

    it('should return value for Add near underflow', async function () {
      should(await this.dateTimeAddNearUnderflow.exec(this.ctx)).eql(MIN_DATETIME_VALUE);
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.dateTimeSubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.dateTimeSubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      should(await this.dateTimeSubtractNearOverflow.exec(this.ctx)).eql(MAX_DATETIME_VALUE);
    });

    it('should return value for Subtract near underflow', async function () {
      should(await this.dateTimeSubtractNearUnderflow.exec(this.ctx)).eql(MIN_DATETIME_VALUE);
    });

    it('should return null for successor overflow', async function () {
      should(await this.dateTimeSuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.dateTimePredecessorUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for successor near overflow', async function () {
      should(await this.dateTimeSuccessorNearOverflow.exec(this.ctx)).eql(MAX_DATETIME_VALUE);
    });

    it('should return value for predecessor near underflow', async function () {
      should(await this.dateTimePredecessorNearUnderflow.exec(this.ctx)).eql(MIN_DATETIME_VALUE);
    });

    // Tests for Precision are include in the spec tests
  });

  describe('Date', () => {
    it('should return null for Add overflow', async function () {
      should(await this.dateAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.dateAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      should(await this.dateAddNearOverflow.exec(this.ctx)).eql(MAX_DATE_VALUE);
    });

    it('should return value for Add near underflow', async function () {
      should(await this.dateAddNearUnderflow.exec(this.ctx)).eql(MIN_DATE_VALUE);
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.dateSubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.dateSubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      should(await this.dateSubtractNearOverflow.exec(this.ctx)).eql(MAX_DATE_VALUE);
    });

    it('should return value for Subtract near underflow', async function () {
      should(await this.dateSubtractNearUnderflow.exec(this.ctx)).eql(MIN_DATE_VALUE);
    });

    it('should return null for successor overflow', async function () {
      should(await this.dateSuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.datePredecessorUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for successor near overflow', async function () {
      should(await this.dateSuccessorNearOverflow.exec(this.ctx)).eql(MAX_DATE_VALUE);
    });

    it('should return value for predecessor near underflow', async function () {
      should(await this.datePredecessorNearUnderflow.exec(this.ctx)).eql(MIN_DATE_VALUE);
    });

    // Tests for Precision are include in the spec tests
  });

  describe('Time', () => {
    it('should return null for Add overflow', async function () {
      should(await this.timeAddOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Add underflow', async function () {
      should(await this.timeAddUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Add near overflow', async function () {
      should(await this.timeAddNearOverflow.exec(this.ctx)).eql(MAX_TIME_VALUE);
    });

    it('should return value for Add near underflow', async function () {
      should(await this.timeAddNearUnderflow.exec(this.ctx)).eql(MIN_TIME_VALUE);
    });

    it('should return null for Subtract overflow', async function () {
      should(await this.timeSubtractOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for Subtract underflow', async function () {
      should(await this.timeSubtractUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for Subtract near overflow', async function () {
      should(await this.timeSubtractNearOverflow.exec(this.ctx)).eql(MAX_TIME_VALUE);
    });

    it('should return value for Subtract near underflow', async function () {
      should(await this.timeSubtractNearUnderflow.exec(this.ctx)).eql(MIN_TIME_VALUE);
    });

    it('should return null for successor overflow', async function () {
      should(await this.timeSuccessorOverflow.exec(this.ctx)).be.null();
    });

    it('should return null for predecessor underflow', async function () {
      should(await this.timePredecessorUnderflow.exec(this.ctx)).be.null();
    });

    it('should return value for successor near overflow', async function () {
      should(await this.timeSuccessorNearOverflow.exec(this.ctx)).eql(MAX_TIME_VALUE);
    });

    it('should return value for predecessor near underflow', async function () {
      should(await this.timePredecessorNearUnderflow.exec(this.ctx)).eql(MIN_TIME_VALUE);
    });

    // Tests for Precision are include in the spec tests
  });

  it('Exp should return null for overflow', async function () {
    should(await this.expOverflow.exec(this.ctx)).be.null();
  });
});
