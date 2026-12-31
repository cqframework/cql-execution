import should from 'should';
import {
  Code,
  CodeSystem,
  CQLValueSet,
  Quantity,
  Ratio,
  ValueSet
} from '../../src/datatypes/datatypes';
import { ExpandValueSet, InValueSet } from '../../src/elm/clinical';
import { Library } from '../../src/elm/library';
import { Context } from '../../src/runtime/context';
import { SYSTEM_INSTANCE_CREATOR } from '../../src/runtime/systemInstanceCreator';
import {
  ELM_CODESYSTEM_TYPE,
  ELM_VALUESET_TYPE,
  ELM_RATIO_TYPE,
  ELM_CONCEPT_TYPE,
  ELM_QUANTITY_TYPE,
  ELM_ANY_TYPE,
  ELM_BOOLEAN_TYPE,
  ELM_CODE_TYPE,
  ELM_DATE_TYPE,
  ELM_DATETIME_TYPE,
  ELM_DECIMAL_TYPE,
  ELM_INTEGER_TYPE,
  ELM_LONG_TYPE,
  ELM_STRING_TYPE,
  ELM_TIME_TYPE,
  ELM_VOCABULARY_TYPE
} from '../../src/util/elmTypes';
const simpleELMWithVersion = require('./fixtures/SimpleLibraryWithVersion.json');

describe('SystemInstanceCreator', () => {
  const creator = SYSTEM_INSTANCE_CREATOR;

  describe('canCreate', () => {
    it('should return true for all concrete system structured types', () => {
      // "structured" types, aka classes, have named elements
      should(creator.canCreate(ELM_CODE_TYPE)).be.true();
      should(creator.canCreate(ELM_CODESYSTEM_TYPE)).be.true();
      should(creator.canCreate(ELM_CONCEPT_TYPE)).be.true();
      should(creator.canCreate(ELM_QUANTITY_TYPE)).be.true();
      should(creator.canCreate(ELM_RATIO_TYPE)).be.true();
      should(creator.canCreate(ELM_VALUESET_TYPE)).be.true();
    });

    it('should return false for system simple types and abstract types', () => {
      // "simple" types, aka primitives, are a single value
      should(creator.canCreate(ELM_BOOLEAN_TYPE)).be.false();
      should(creator.canCreate(ELM_DATE_TYPE)).be.false();
      should(creator.canCreate(ELM_DATETIME_TYPE)).be.false();
      should(creator.canCreate(ELM_DECIMAL_TYPE)).be.false();
      should(creator.canCreate(ELM_INTEGER_TYPE)).be.false();
      should(creator.canCreate(ELM_LONG_TYPE)).be.false();
      should(creator.canCreate(ELM_STRING_TYPE)).be.false();
      should(creator.canCreate(ELM_TIME_TYPE)).be.false();

      // abstract types are not meant to be instantiated directly
      should(creator.canCreate(ELM_ANY_TYPE)).be.false();
      should(creator.canCreate(ELM_VOCABULARY_TYPE)).be.false();
    });

    it('should return false for non-system types', () => {
      should(creator.canCreate('{urn:hl7-org:elm-types:r1}NotARealType')).be.false();
      should(creator.canCreate('{urn:hl7-org:elm-types:r42}Quantity')).be.false();
      should(creator.canCreate('{http://hl7.org/fhir}Quantity')).be.false();
      should(creator.canCreate('{http://hl7.org/fhir/us/qicore}Patient')).be.false();
    });
  });

  it('should construct a CodeSystem with its metadata', () => {
    const system = creator.createInstance(ELM_CODESYSTEM_TYPE, {
      id: 'http://loinc.org',
      version: '1',
      name: 'LOINC'
    });
    should(system).be.instanceof(CodeSystem);
    should(system.id).equal('http://loinc.org');
    should(system.version).equal('1');
    should(system.name).equal('LOINC');
    should(system.isCodeSystem).be.true();
  });

  it('should construct a CQLValueSet and preserve its code systems', () => {
    const codesystems = [new CodeSystem('http://loinc.org')];
    const valueset = creator.createInstance(ELM_VALUESET_TYPE, {
      id: 'urn:test:valueset',
      version: '1',
      name: 'Test value set',
      codesystems
    });
    should(valueset).be.instanceof(CQLValueSet);
    should(valueset.id).equal('urn:test:valueset');
    should(valueset.version).equal('1');
    should(valueset.name).equal('Test value set');
    should(valueset.codesystems).equal(codesystems);
  });

  it('should allow omitted optional metadata for CodeSystem', () => {
    const instance = creator.createInstance(ELM_CODESYSTEM_TYPE, { id: 'urn:test' });
    should(instance).be.instanceof(CodeSystem);
    should(instance.id).equal('urn:test');
    should(instance.version).be.undefined();
    should(instance.name).be.undefined();
  });

  it('should allow omitted optional metadata for ValueSet', () => {
    const instance = creator.createInstance(ELM_VALUESET_TYPE, { id: 'urn:test' });
    should(instance).be.instanceof(CQLValueSet);
    should(instance.id).equal('urn:test');
    should(instance.version).be.undefined();
    should(instance.name).be.undefined();
    should(instance.codesystems).be.undefined();
  });

  it('should construct a Ratio with working quantity operations', () => {
    const numerator = new Quantity(1, 'mg');
    const denominator = new Quantity(2, 'mL');
    const ratio = creator.createInstance(ELM_RATIO_TYPE, { numerator, denominator });
    should(ratio).be.instanceof(Ratio);
    should(ratio.numerator).equal(numerator);
    should(ratio.denominator).equal(denominator);
    const scaledRatio = new Ratio(new Quantity(2, 'mg'), new Quantity(4, 'mL'));
    should(ratio.equals(scaledRatio)).be.false();
    should(ratio.equivalent(scaledRatio)).be.true();
  });

  it('should reject ratios missing either quantity', () => {
    should(() => creator.createInstance(ELM_RATIO_TYPE, { denominator: new Quantity(1) })).throw(
      'Cannot create a ratio with an undefined numerator'
    );
    should(() => creator.createInstance(ELM_RATIO_TYPE, { numerator: new Quantity(1) })).throw(
      'Cannot create a ratio with an undefined denominator'
    );
  });

  it('should return null for other namespaces and unknown System types', () => {
    const fields = { id: 'test' };
    should(creator.createInstance('{urn:test}CodeSystem', fields)).be.null();
    should(creator.createInstance('{urn:hl7-org:elm-types:r1}Unknown', fields)).be.null();
  });

  it('should support terminology operations on constructed value sets', async () => {
    const code = new Code('12345', 'http://loinc.org');
    const expansion = new ValueSet('urn:test:valueset', '1', [code]);
    const context = new Context(new Library(simpleELMWithVersion));
    context.codeService = {
      findValueSetsByOid: () => [expansion],
      findValueSet: (id, version) => {
        should(id).equal('urn:test:valueset');
        should(version).equal('1');
        return expansion;
      }
    };
    context.set(
      'valueset',
      context.createInstance(ELM_VALUESET_TYPE, {
        id: 'urn:test:valueset',
        version: '1'
      })
    );
    context.set('code', code);
    const valuesetExpression = { type: 'ExpressionRef', name: 'valueset' };
    const contains = new InValueSet({
      code: { type: 'ExpressionRef', name: 'code' },
      valuesetExpression
    });
    should(await contains.exec(context)).be.true();
    should(await new ExpandValueSet({ operand: valuesetExpression }).exec(context)).eql([code]);
  });
});
