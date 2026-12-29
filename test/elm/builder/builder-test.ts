import should from 'should';
import { Library, Executor, PatientSource, NullMessageListener, DateTime } from '../../../src/cql';
import { build } from '../../../src/elm/builder';
import { UnimplementedExpression } from '../../../src/elm/expression';
import { AnnotatedError } from '../../../src/util/customErrors';

// An ELM type that this engine has no class for. ELM like this cannot be generated from CQL by the
// translator this project builds its test data with, so the ELM for these tests is written by hand.
const UNKNOWN_TYPE = 'NotAnImplementedOperator';

const unknownOperator = (localId: string) => ({
  localId,
  locator: '3:15-3:40',
  type: UNKNOWN_TYPE,
  operand: { valueType: '{urn:hl7-org:elm-types:r1}Integer', value: '1', type: 'Literal' }
});

const libraryWith = (defs: { name: string; expression: any }[]) => ({
  library: {
    identifier: { id: 'UnknownType', version: '1' },
    schemaIdentifier: { id: 'urn:hl7-org:elm', version: 'r1' },
    usings: { def: [{ localIdentifier: 'System', uri: 'urn:hl7-org:elm-types:r1' }] },
    statements: {
      def: defs.map(d => ({ ...d, context: 'Patient', accessLevel: 'Public' }))
    }
  }
});

const execute = (json: any) =>
  new Executor(new Library(json), undefined, undefined, new NullMessageListener()).exec(
    new PatientSource([{ id: '1' }])
  );

describe('build', () => {
  it('should return null for null and undefined', () => {
    should(build(null)).be.null();
    should(build(undefined)).be.undefined();
  });

  it('should build each element of an array', () => {
    const built = build([
      { valueType: '{urn:hl7-org:elm-types:r1}Integer', value: '1', type: 'Literal' },
      { type: 'Null' }
    ]) as any[];
    built.should.have.length(2);
    built[0].constructor.name.should.equal('IntegerLiteral');
    built[1].constructor.name.should.equal('Null');
  });

  it('should return null for an object with no type, such as a function operand definition', () => {
    should(
      build({
        name: 'x',
        operandTypeSpecifier: {
          name: '{urn:hl7-org:elm-types:r1}Integer',
          type: 'NamedTypeSpecifier'
        }
      })
    ).be.null();
  });

  it('should build an unimplemented expression for a type it does not know', () => {
    const built = build(unknownOperator('1'));
    should(built).be.instanceOf(UnimplementedExpression);
  });

  it('should not treat an inherited property name as an implemented type', () => {
    should(build({ type: 'constructor' })).be.instanceOf(UnimplementedExpression);
    should(build({ type: 'toString' })).be.instanceOf(UnimplementedExpression);
  });
});

describe('Library with an ELM type that is not implemented', () => {
  it('should load, so that the error is raised only if the expression is evaluated', () => {
    const lib = new Library(libraryWith([{ name: 'Unknown', expression: unknownOperator('1') }]));
    should.exist(lib.expressions.Unknown);
  });

  it('should raise an error naming the type when the expression is the whole definition', async () => {
    await execute(
      libraryWith([{ name: 'Unknown', expression: unknownOperator('1') }])
    ).should.be.rejectedWith(new RegExp(`Unimplemented Expression: ${UNKNOWN_TYPE}`));
  });

  it('should raise an error, not evaluate to null, when it is the operand of a unary operator', async () => {
    await execute(
      libraryWith([
        {
          name: 'IsNullOfUnknown',
          expression: { localId: '2', type: 'IsNull', operand: unknownOperator('1') }
        }
      ])
    ).should.be.rejectedWith(new RegExp(`Unimplemented Expression: ${UNKNOWN_TYPE}`));
  });

  it('should raise an error naming the type when it is an operand of a binary operator', async () => {
    await execute(
      libraryWith([
        {
          name: 'AddUnknown',
          expression: {
            localId: '2',
            type: 'Add',
            operand: [
              unknownOperator('1'),
              { valueType: '{urn:hl7-org:elm-types:r1}Integer', value: '1', type: 'Literal' }
            ]
          }
        }
      ])
    ).should.be.rejectedWith(new RegExp(`Unimplemented Expression: ${UNKNOWN_TYPE}`));
  });

  it('should report the library, local id and locator of the expression', async () => {
    try {
      await execute(libraryWith([{ name: 'Unknown', expression: unknownOperator('1') }]));
      should.fail(null, null, 'expected execution to raise an error');
    } catch (e: any) {
      should(e).be.instanceOf(AnnotatedError);
      e.libraryName.should.equal('UnknownType|1');
      e.expressionName.should.equal('UnimplementedExpression');
      should(e.localId).equal('1');
      should(e.locator).equal('3:15-3:40');
    }
  });

  it('should still evaluate another definition of the same library on its own', async () => {
    const lib = new Library(
      libraryWith([
        { name: 'Unknown', expression: unknownOperator('1') },
        {
          name: 'Known',
          expression: {
            valueType: '{urn:hl7-org:elm-types:r1}Integer',
            value: '1',
            type: 'Literal'
          }
        }
      ])
    );
    const results = await new Executor(lib).exec_expression(
      'Known',
      new PatientSource([{ id: '1' }]),
      DateTime.fromJSDate(new Date())
    );
    results.patientResults['1'].Known.should.equal(1);
  });
});
