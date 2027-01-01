import should from 'should';
import { Library, PatientContext } from '../../../src/cql';
import '../../../src/elm/expressions';

const INT = '{urn:hl7-org:elm-types:r1}Integer';
const BOOL = '{urn:hl7-org:elm-types:r1}Boolean';
const STR = '{urn:hl7-org:elm-types:r1}String';

function literal(valueType: string, value: string) {
  return { type: 'Literal', valueType, value };
}

function message(source: any, condition: boolean, severity: string, text = 'boom') {
  return {
    type: 'Message',
    source,
    condition: literal(BOOL, condition ? 'true' : 'false'),
    code: literal(STR, 'c'),
    severity: literal(STR, severity),
    message: literal(STR, text)
  };
}

function buildLibrary() {
  const errorMessage = message(literal(INT, '1'), true, 'Error');
  return new Library({
    library: {
      identifier: { id: 'MessageSemantics', version: '1.0.0' },
      schemaIdentifier: { id: 'urn:hl7-org:elm', version: 'r1' },
      usings: { def: [{ localIdentifier: 'System', uri: 'urn:hl7-org:elm-types:r1' }] },
      statements: {
        def: [
          { name: 'ErrorTrue', context: 'Patient', expression: errorMessage },
          {
            name: 'ErrorUsedLater',
            context: 'Patient',
            expression: { type: 'Add', operand: [errorMessage, literal(INT, '1')] }
          },
          {
            name: 'WarningTrue',
            context: 'Patient',
            expression: message(literal(INT, '1'), true, 'Warning', 'w')
          },
          {
            name: 'ErrorFalse',
            context: 'Patient',
            expression: message(literal(INT, '1'), false, 'Error')
          },
          {
            name: 'ErrorLower',
            context: 'Patient',
            expression: message(literal(INT, '1'), true, 'error')
          }
        ]
      }
    }
  });
}

describe('Message severity Error', () => {
  let lib: Library;
  let heard: any[];
  let ctx: PatientContext;

  beforeEach(function () {
    lib = buildLibrary();
    heard = [];
    ctx = new PatientContext(lib, null, undefined, undefined, undefined, {
      onMessage(source: any, code: string, severity: string, message: string) {
        heard.push({ source, code, severity, message });
      }
    } as any);
  });

  async function evalName(name: string) {
    return lib.expressions[name].exec(ctx);
  }

  it('stops evaluation when the condition is true and severity is Error', async function () {
    await evalName('ErrorTrue').should.be.rejectedWith(/c: boom/);
    heard.should.deepEqual([{ source: 1, code: 'c', severity: 'Error', message: 'boom' }]);
  });

  it('does not use the source in a later operation', async function () {
    await evalName('ErrorUsedLater').should.be.rejectedWith(/c: boom/);
  });

  it('treats a lowercase error severity as Error', async function () {
    await evalName('ErrorLower').should.be.rejectedWith(/c: boom/);
    heard.should.deepEqual([{ source: 1, code: 'c', severity: 'error', message: 'boom' }]);
  });

  it('continues for Warning and for an Error whose condition is false', async function () {
    should(await evalName('WarningTrue')).equal(1);
    heard.should.deepEqual([{ source: 1, code: 'c', severity: 'Warning', message: 'w' }]);
    heard.length = 0;
    should(await evalName('ErrorFalse')).equal(1);
    heard.should.deepEqual([]);
  });

  it('stops when no custom listener is installed', async function () {
    const bare = new PatientContext(lib);
    await lib.expressions.ErrorTrue.exec(bare).should.be.rejectedWith(/c: boom/);
  });
});
