import { Code, CodeSystem, Concept, CQLValueSet, ValueSet } from '../../src/datatypes/clinical';
import should from 'should';

describe('Code', () => {
  let code: Code, code_no_version: Code, code_no_codesystem: Code;
  beforeEach(() => {
    code = new Code('ABC', '5.4.3.2.1', '1');
    code_no_version = new Code('ABC', '5.4.3.2.1');
    code_no_codesystem = new Code('ABC');
  });

  it('should properly represent the code, system, and version', () => {
    code.code.should.equal('ABC');
    code.system.should.equal('5.4.3.2.1');
    code.version.should.equal('1');
  });

  it('should match code by Code object', () => {
    code.hasMatch(new Code('ABC', '5.4.3.2.1', '1')).should.be.true();
  });

  it('should match code by Concept object', () => {
    code
      .hasMatch(new Concept([new Code('ABC', '5.4.3.2.1', '2'), new Code('ABC', '5.4.3.2.1', '1')]))
      .should.be.true();
  });

  it('should match code by array of Code objects', () => {
    code.hasMatch([new Code('ABC', '5.4.3.2.1', '1')]).should.be.true();
  });

  it('should match code by array of Concept objects', () => {
    code
      .hasMatch([
        new Concept([new Code('ABC', '5.4.3.2.1', '2'), new Code('ABC', '5.4.3.2.1', '1')])
      ])
      .should.be.true();
  });

  it('should match code with different version', () => {
    code.hasMatch(new Code('ABC', '5.4.3.2.1', '3')).should.be.true();
  });

  it('should match code with no version', () => {
    code.hasMatch(new Code('ABC', '5.4.3.2.1')).should.be.true();
  });

  it('should match code with version if does not have version', () => {
    code_no_version.hasMatch(new Code('ABC', '5.4.3.2.1', '3')).should.be.true();
  });

  it('should match code with no version if does not have version', () => {
    code_no_version.hasMatch(new Code('ABC', '5.4.3.2.1')).should.be.true();
  });

  it('should not match code with different code system', () => {
    code.hasMatch(new Code('ABC', '5.4.3.2.2')).should.be.false();
  });

  it('should not match code with no code system', () => {
    code.hasMatch(new Code('ABC')).should.be.false();
  });

  it('should not match code with code system if does not have code system', () => {
    code_no_codesystem.hasMatch(new Code('ABC', '5.4.3.2.1')).should.be.false();
  });

  it('should match code with no code system if does not have code system', () => {
    code_no_codesystem.hasMatch(new Code('ABC')).should.be.true();
  });

  it('should not match different code with no code system if does not have code system', () => {
    code_no_codesystem.hasMatch(new Code('CBA')).should.be.false();
  });

  it('should match code with Concept object with different versions', () => {
    code
      .hasMatch(new Concept([new Code('ABC', '5.4.3.2.1', '9'), new Code('ABC', '5.4.3.2.1', '8')]))
      .should.be.true();
  });
});

describe('Concept', () => {
  let concept: Concept;
  beforeEach(() => {
    concept = new Concept([new Code('ABC', '5.4.3.2.1', '1'), new Code('ABC', '5.4.3.2.1', '2')]);
  });

  it('should match concept by Code object', () => {
    concept.hasMatch(new Code('ABC', '5.4.3.2.1', '1')).should.be.true();
  });

  it('should match concept by Concept object', () => {
    concept
      .hasMatch(new Concept([new Code('ABC', '5.4.3.2.1', '2'), new Code('DEF', '5.4.3.2.1', '3')]))
      .should.be.true();
  });

  it('should match concept by array of Code objects', () => {
    concept.hasMatch([new Code('ABC', '5.4.3.2.1', '1')]).should.be.true();
  });

  it('should match concept by array of Concept objects', () => {
    concept
      .hasMatch([
        new Concept([new Code('ABC', '5.4.3.2.1', '2'), new Code('DEF', '5.4.3.2.1', '3')])
      ])
      .should.be.true();
  });

  it('should match concept with Code object with different version', () => {
    concept.hasMatch(new Code('ABC', '5.4.3.2.1', '3')).should.be.true();
  });

  it('should match Concept object with different versions', () => {
    concept
      .hasMatch(new Concept([new Code('ABC', '5.4.3.2.1', '9'), new Code('ABC', '5.4.3.2.1', '8')]))
      .should.be.true();
  });
});

describe('CQLValueSet', () => {
  let valueSet: CQLValueSet;
  beforeEach(() => {
    valueSet = new CQLValueSet('1.2.3.4.5', '1', 'name', [new CodeSystem('systemId')]);
  });

  it('should properly represent the id, version, name, codesystems', () => {
    valueSet.id.should.equal('1.2.3.4.5');
    valueSet.version.should.equal('1');
    valueSet.name.should.equal('name');
    valueSet.codesystems.length.should.equal(1);
    valueSet.codesystems[0].should.eql(new CodeSystem('systemId'));
  });
});

describe('ValueSet', () => {
  let valueSet: ValueSet;
  beforeEach(() => {
    valueSet = new ValueSet('1.2.3.4.5', '1', [
      new Code('ABC', '5.4.3.2.1', '1'),
      new Code('DEF', '5.4.3.2.1', '2'),
      new Code('GHI', '5.4.3.4.5', '3')
    ]);
  });

  it('should properly represent the OID, version and codes', () => {
    valueSet.oid.should.equal('1.2.3.4.5');
    valueSet.version.should.equal('1');
    valueSet.codes.length.should.equal(3);
    valueSet.codes[0].should.eql(new Code('ABC', '5.4.3.2.1', '1'));
    valueSet.codes[1].should.eql(new Code('DEF', '5.4.3.2.1', '2'));
    valueSet.codes[2].should.eql(new Code('GHI', '5.4.3.4.5', '3'));
  });

  it('should match code by Code object', () => {
    valueSet.hasMatch(new Code('DEF', '5.4.3.2.1', '2')).should.be.true();
  });

  it('should match code by Concept object', () => {
    valueSet
      .hasMatch(new Concept([new Code('DEF', '5.4.3.2.1', '1'), new Code('DEF', '5.4.3.2.1', '2')]))
      .should.be.true();
  });

  it('should match code by array of Code objects', () => {
    valueSet.hasMatch([new Code('DEF', '5.4.3.2.1', '2')]).should.be.true();
  });

  it('should match code by array of Concept objects', () => {
    valueSet
      .hasMatch([
        new Concept([new Code('DEF', '5.4.3.2.1', '1'), new Code('DEF', '5.4.3.2.1', '2')])
      ])
      .should.be.true();
  });

  it('should match code with different version', () => {
    valueSet.hasMatch(new Code('DEF', '5.4.3.2.1', '3')).should.be.true();
  });

  it('should match Concept with different code versions', () => {
    valueSet
      .hasMatch(new Concept([new Code('DEF', '5.4.3.2.1', '9'), new Code('DEF', '5.4.3.2.1', '9')]))
      .should.be.true();
  });

  it('should expand the valueset properly', () => {
    const received: Code[] = valueSet.expand();
    const expected: Code[] = [
      new Code('ABC', '5.4.3.2.1', '1'),
      new Code('DEF', '5.4.3.2.1', '2'),
      new Code('GHI', '5.4.3.4.5', '3')
    ];

    received.length.should.be.equal(expected.length);

    for (let i = 0; i < received.length; i++) {
      expected[i].hasMatch(received[i]).should.be.true();
    }
  });

  it('should  expand the valueset without duplicates', () => {
    const duplicatedValueSet = new ValueSet('1.2.3.4.5', '1', [
      new Code('ABC', '5.4.3.2.1', '1'),
      new Code('DEF', '5.4.3.2.1', '2'),
      new Code('GHI', '5.4.3.4.5', '3'),
      new Code('GHI', '5.4.3.4.5', '3')
    ]);
    const received: Code[] = duplicatedValueSet.expand();
    const expected: Code[] = [
      new Code('ABC', '5.4.3.2.1', '1'),
      new Code('DEF', '5.4.3.2.1', '2'),
      new Code('GHI', '5.4.3.4.5', '3')
    ];

    received.length.should.be.equal(expected.length);

    for (let i = 0; i < received.length; i++) {
      expected[i].hasMatch(received[i]).should.be.true();
    }
  });

  it('should  expand the valueset without undefined', () => {
    const duplicatedValueSet = new ValueSet('1.2.3.4.5', '1', [
      new Code('ABC', '5.4.3.2.1', '1'),
      new Code('DEF', '5.4.3.2.1', '2'),
      new Code('GHI', '5.4.3.4.5', '3'),
      null
    ]);
    const received: Code[] = duplicatedValueSet.expand();
    const expected: Code[] = [
      new Code('ABC', '5.4.3.2.1', '1'),
      new Code('DEF', '5.4.3.2.1', '2'),
      new Code('GHI', '5.4.3.4.5', '3')
    ];

    received.length.should.be.equal(expected.length);

    for (let i = 0; i < received.length; i++) {
      expected[i].hasMatch(received[i]).should.be.true();
    }
  });
});

describe('CodeSystem', () => {
  let codeSystemWithVersion: CodeSystem, codeSystemNoVersion: CodeSystem;

  beforeEach(() => {
    codeSystemWithVersion = new CodeSystem('5.4.3.2.1', '1', 'ExampleName');
    codeSystemNoVersion = new CodeSystem('5.4.3.2.1', undefined, 'ExampleName');
  });

  it('should properly represent the name, id, and version', () => {
    codeSystemWithVersion.name.should.equal('ExampleName');
    codeSystemWithVersion.id.should.equal('5.4.3.2.1');
    codeSystemWithVersion.version.should.equal('1');
  });

  it('should properly represent the name and id when no version is present', () => {
    codeSystemNoVersion.name.should.equal('ExampleName');
    codeSystemNoVersion.id.should.equal('5.4.3.2.1');
    should.not.exist(codeSystemNoVersion.version);
  });

  describe('equivalent', () => {
    it('should return true for CodeSystems with the same id and version regardless of name', () => {
      codeSystemWithVersion
        .equivalent(new CodeSystem('5.4.3.2.1', '1', 'this is a totally different name'))
        .should.be.true();
    });

    it('should return true for CodeSystems with the same id and no version', () => {
      codeSystemNoVersion.equivalent(new CodeSystem('5.4.3.2.1')).should.be.true();
    });

    it('should return false for CodeSystems with different ids', () => {
      codeSystemWithVersion.equivalent(new CodeSystem('5.4.3.2.2', '1')).should.be.false();
    });

    it('should return false for CodeSystems with different versions', () => {
      codeSystemWithVersion.equivalent(new CodeSystem('5.4.3.2.1', '2')).should.be.false();
    });

    it('should return false for CodeSystems where one is versioned and one is not', () => {
      codeSystemWithVersion.equivalent(codeSystemNoVersion).should.be.false();
    });

    it('should return false when passed in a non-CodeSystem', () => {
      codeSystemWithVersion.equivalent(new CQLValueSet('5.4.3.2.1', '1')).should.be.false();
      codeSystemWithVersion.equivalent(new Code('ABC', '5.4.3.2.1', '1')).should.be.false();
      // even if it has the right fields, a plain object is not a CodeSystem
      codeSystemWithVersion.equivalent({ id: '5.4.3.2.1', version: '1' }).should.be.false();
    });
  });
});
