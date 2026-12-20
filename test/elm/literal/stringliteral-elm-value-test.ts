import { Library, PatientContext } from '../../../src/cql';
import { StringLiteral } from '../../../src/elm/literal';

const STR = '{urn:hl7-org:elm-types:r1}String';

function library(defs: Array<[string, any]>) {
  return new Library({
    library: {
      identifier: { id: 'StringLiteralEscapes', version: '1.0.0' },
      schemaIdentifier: { id: 'urn:hl7-org:elm', version: 'r1' },
      usings: { def: [{ localIdentifier: 'System', uri: 'urn:hl7-org:elm-types:r1' }] },
      statements: {
        def: defs.map(([name, expression]) => ({ name, context: 'Patient', expression }))
      }
    }
  });
}

describe('StringLiteral ELM value', () => {
  it('returns a backslash that precedes a quote', async function () {
    const literal = new StringLiteral({
      type: 'Literal',
      valueType: STR,
      value: "a\\'b"
    });
    const ctx = new PatientContext(library([]), null);
    (await literal.exec(ctx)).should.equal("a\\'b");
    (await literal.exec(ctx)).should.have.length(4);
  });

  it('returns a backslash that precedes a double quote', async function () {
    const literal = new StringLiteral({
      type: 'Literal',
      valueType: STR,
      value: 'a\\"b'
    });
    const ctx = new PatientContext(library([]), null);
    (await literal.exec(ctx)).should.equal('a\\"b');
    (await literal.exec(ctx)).should.have.length(4);
  });

  it('leaves an already unescaped quote unchanged', async function () {
    const literal = new StringLiteral({
      type: 'Literal',
      valueType: STR,
      value: "a'b"
    });
    const ctx = new PatientContext(library([]), null);
    (await literal.exec(ctx)).should.equal("a'b");
  });
});
