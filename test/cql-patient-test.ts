import 'should';
import { Patient, PatientSource } from '../src/cql-patient';
import * as DT from '../src/datatypes/datatypes';
import { ELM_NAMED_TYPE_SPECIFIER } from '../src/util/elmTypes';

describe('Record', () => {
  let encRecord: any, cndRecord: any;
  beforeEach(() => {
    const patient = new Patient({
      records: [
        {
          recordType: 'Encounter',
          id: 'http://cqframework.org/1/1',
          code: {
            code: '185349003',
            system: '2.16.840.1.113883.6.96',
            version: '2013-09',
            display: 'Encounter for "check-up" (procedure)'
          },
          period: { low: '1978-07-15T10:00', high: '1978-07-15T10:45' }
        },
        {
          recordType: 'Condition',
          id: 'http://cqframework.org/1/2',
          code: {
            code: '1532007',
            system: '2.16.840.1.113883.6.96',
            version: '2013-09',
            display: 'Viral pharyngitis (disorder)'
          },
          bodySite: [
            {
              code: '2175005',
              system: '2.16.840.1.113883.6.96',
              version: '2013-09',
              display: 'Structure of pharyngeal cavity (body structure)'
            },
            {
              code: '45206002',
              system: '2.16.840.1.113883.6.96',
              version: '2013-09',
              display: 'Nasal structure (body structure)'
            }
          ],
          period: { low: '1982-03-12', high: '1982-03-26' }
        }
      ]
    });
    [encRecord, cndRecord] = Object.values(patient.records).map((r: any) => r[0]);
  });

  it('should get simple record entries', () => {
    encRecord.get('id').should.equal('http://cqframework.org/1/1');
    encRecord.get('recordType').should.equal('Encounter');
    cndRecord.get('id').should.equal('http://cqframework.org/1/2');
    cndRecord.get('recordType').should.equal('Condition');
  });

  it('should get code for a single code', () => {
    encRecord
      .getCode('code')
      .should.eql(
        new DT.Code(
          '185349003',
          '2.16.840.1.113883.6.96',
          '2013-09',
          'Encounter for "check-up" (procedure)'
        )
      );
  });

  it('should get code for a code list', () => {
    cndRecord
      .getCode('bodySite')
      .should.eql([
        new DT.Code(
          '2175005',
          '2.16.840.1.113883.6.96',
          '2013-09',
          'Structure of pharyngeal cavity (body structure)'
        ),
        new DT.Code(
          '45206002',
          '2.16.840.1.113883.6.96',
          '2013-09',
          'Nasal structure (body structure)'
        )
      ]);
  });

  it('should get dates', () => {
    cndRecord.getDate('period.low').should.eql(DT.DateTime.parse('1982-03-12'));
    cndRecord.getDate('period.high').should.eql(DT.DateTime.parse('1982-03-26'));
  });

  it('should get intervals', () => {
    encRecord
      .getInterval('period')
      .should.eql(
        new DT.Interval(
          DT.DateTime.parse('1978-07-15T10:00'),
          DT.DateTime.parse('1978-07-15T10:45')
        )
      );
  });

  it('should get date or interval', () => {
    cndRecord.getDateOrInterval('period.low').should.eql(DT.DateTime.parse('1982-03-12'));
    encRecord
      .getDateOrInterval('period')
      .should.eql(
        new DT.Interval(
          DT.DateTime.parse('1978-07-15T10:00'),
          DT.DateTime.parse('1978-07-15T10:45')
        )
      );
  });
});

describe('Patient', () => {
  let patient: Patient;
  beforeEach(() => {
    patient = new Patient({
      id: '1',
      name: 'Bob Jones',
      gender: 'M',
      birthDate: '1974-07-12T11:15',
      records: [
        {
          id: 'http://cqframework.org/1/1',
          recordType: 'Encounter',
          code: {
            code: '185349003',
            system: '2.16.840.1.113883.6.96',
            version: '2013-09',
            display: 'Encounter for "check-up" (procedure)'
          },
          period: { low: '1978-07-15T10:00', high: '1978-07-15T10:45' }
        },
        {
          id: 'http://cqframework.org/1/2',
          recordType: 'Condition',
          code: {
            code: '1532007',
            system: '2.16.840.1.113883.6.96',
            version: '2013-09',
            display: 'Viral pharyngitis (disorder)'
          },
          period: { low: '1982-03-12', high: '1982-03-26' }
        }
      ]
    });
  });

  it('should contain patient attributes', () => {
    patient.id.should.equal('1');
    patient.name.should.equal('Bob Jones');
    patient.gender.should.equal('M');
    patient.birthDate?.should.eql(DT.DateTime.parse('1974-07-12T11:15'));
  });

  it('should find records by profile', () => {
    const encounters = patient.findRecords(
      '{https://github.com/cqframework/cql-execution/simple}Encounter'
    );
    encounters.length.should.equal(1);
    encounters[0].get('id').should.equal('http://cqframework.org/1/1');

    const conditions = patient.findRecords(
      '{https://github.com/cqframework/cql-execution/simple}Condition'
    );
    conditions.length.should.equal(1);
    conditions[0].get('id').should.equal('http://cqframework.org/1/2');
  });

  it('should return empty array for unfound records', () => {
    patient
      .findRecords('{https://github.com/cqframework/cql-execution/simple}Foo')
      .should.be.empty();
  });
});

describe('SimpleInstanceCreator', () => {
  const creator = new PatientSource([]).getInstanceCreator();
  const namespace = '{https://github.com/cqframework/cql-execution/simple}';

  it('should enable type checking of a constructed Encounter', () => {
    const encounterType = { type: ELM_NAMED_TYPE_SPECIFIER, name: `${namespace}Encounter` };
    const encounter = creator.createInstance(encounterType.name, { id: '1' });

    encounter._is(encounterType).should.be.true();
    encounter._is({ ...encounterType, name: `${namespace}Record` }).should.be.true();
    encounter._is({ ...encounterType, name: `${namespace}Condition` }).should.be.false();
  });

  it('should enable type checking of a constructed Patient', () => {
    const patientType = { type: ELM_NAMED_TYPE_SPECIFIER, name: `${namespace}Patient` };
    const patient = creator.createInstance(patientType.name, { id: '1' });

    patient._is(patientType).should.be.true();
    patient._is({ ...patientType, name: `${namespace}Record` }).should.be.true();
    patient._is({ ...patientType, name: `${namespace}Condition` }).should.be.false();
  });

  it('should preserve the evaluated birth date on a constructed Patient', () => {
    const birthDate = DT.DateTime.parse('1974-07-12T11:15:00.123Z');
    const patient = creator.createInstance(`${namespace}Patient`, { birthDate });

    patient.birthDate.should.equal(birthDate);
    patient.get('birthDate').should.equal(birthDate);
    patient.getDate('birthDate').should.equal(birthDate);
    patient.getDateOrInterval('birthDate').should.equal(birthDate);
  });

  it('should preserve the evaluated period and its open boundary on a constructed Encounter', () => {
    const low = DT.DateTime.parse('1978-07-15T10:00Z');
    const high = DT.DateTime.parse('1978-07-15T10:45Z');
    const period = new DT.Interval(low, high, false, true);
    const encounter = creator.createInstance(`${namespace}Encounter`, { period });

    encounter.get('period').should.equal(period);
    encounter.getInterval('period').should.equal(period);
    encounter.getDateOrInterval('period').should.equal(period);
    encounter.getDate('period.low').should.equal(low);
  });

  it('should preserve the original evaluated code from a constructed Encounter', () => {
    const code = new DT.Code('185349003', 'http://snomed.info/sct');
    const encounter = creator.createInstance(`${namespace}Encounter`, { code });

    encounter.get('code').should.equal(code);
    encounter.getCode('code').should.equal(code);
  });
});
