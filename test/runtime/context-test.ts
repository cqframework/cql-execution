import should from 'should';
import { Context, Library } from '../../src/cql';
import * as dt from '../../src/datatypes/datatypes';

const simpleELMWithVersion = require('./fixtures/SimpleLibraryWithVersion.json');

describe('Context', () => {
  let library: Library;
  let context: Context;

  beforeEach(() => {
    library = new Library(simpleELMWithVersion);
    context = new Context(library);
  });
  describe('#childContext', () => {
    it('should create a child context with values when an argument is passed in', () => {
      const child = context.childContext({ hello: 'world' });
      should(child.context_values).eql({ hello: 'world' });
    });

    it('should create a child context with empty values when no argument is passed in', () => {
      const child = context.childContext();
      should(child.context_values).eql({});
    });

    it('should create a child context with empty values when undefined argument is passed in', () => {
      const child = context.childContext(undefined);
      should(child.context_values).eql({});
    });

    // Tests solution for https://github.com/cqframework/cql-execution/issues/277
    it('should create a child context with empty values when null argument is passed in', () => {
      const child = context.childContext(null);
      should(child.context_values).eql({});
    });
  });

  describe('isDirectInstanceOfSystemClass', () => {
    it('should return true for direct instances of system classes', () => {
      should(context.isDirectInstanceOfSystemClass(new dt.Code('hello'))).be.true();
      should(context.isDirectInstanceOfSystemClass(new dt.CodeSystem('snomed'))).be.true();
      should(context.isDirectInstanceOfSystemClass(new dt.Concept(['hello', 'hi']))).be.true();
      should(context.isDirectInstanceOfSystemClass(new dt.DateTime(2005))).be.true();
      should(context.isDirectInstanceOfSystemClass(new dt.Date(2005))).be.true();
      should(context.isDirectInstanceOfSystemClass(new dt.Quantity(100, 'Cel'))).be.true();
      should(
        context.isDirectInstanceOfSystemClass(new dt.Ratio(new dt.Quantity(1), new dt.Quantity(2)))
      ).be.true();
      should(
        context.isDirectInstanceOfSystemClass(new dt.ValueSet('2.16.840.1.113883.6.96'))
      ).be.true();
    });

    it('should return false for instances of subclasses of system classes', () => {
      const BetterCode = class extends dt.Code {};
      should(new BetterCode('hello').isCode).be.true();
      should(context.isDirectInstanceOfSystemClass(new BetterCode('hello'))).be.false();

      const BetterQuantity = class extends dt.Quantity {};
      should(new BetterQuantity(10, 'cm').isQuantity).be.true();
      should(context.isDirectInstanceOfSystemClass(new BetterQuantity(1, 'm'))).be.false();
    });

    it('should return false for all other types', () => {
      should(context.isDirectInstanceOfSystemClass(null)).be.false();
      should(context.isDirectInstanceOfSystemClass({ code: 'hello', isCode: true })).be.false();
      should(
        context.isDirectInstanceOfSystemClass({ value: 3, unit: 'm', isQuantity: true })
      ).be.false();
    });
  });
});
