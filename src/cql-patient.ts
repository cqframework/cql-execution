import * as DT from './datatypes/datatypes';
import {
  InstanceCreator,
  DataProvider,
  NamedTypeSpecifier,
  PatientObject,
  RecordObject
} from './types';
import { ELM_ANY_TYPE, ELM_NAMED_TYPE_SPECIFIER } from './util/elmTypes';

export class Record implements RecordObject {
  sourceObject: any; // either a plain object or an evaluated instance from a data model
  id: string;
  evaluated: boolean; // whether the backing `sourceObject` has already been evaluated into CQL objects

  constructor(sourceObject: any, evaluated: boolean = false) {
    this.sourceObject = sourceObject;
    this.id = this.sourceObject.id;
    this.evaluated = evaluated;
  }

  _is(typeSpecifier: NamedTypeSpecifier) {
    return this._typeHierarchy().some(
      t => t.type === typeSpecifier.type && t.name == typeSpecifier.name
    );
  }

  _typeHierarchy(): NamedTypeSpecifier[] {
    return [
      {
        name: `{https://github.com/cqframework/cql-execution/simple}${this.sourceObject.recordType}`,
        type: ELM_NAMED_TYPE_SPECIFIER
      },
      {
        name: '{https://github.com/cqframework/cql-execution/simple}Record',
        type: ELM_NAMED_TYPE_SPECIFIER
      },
      { name: ELM_ANY_TYPE, type: ELM_NAMED_TYPE_SPECIFIER }
    ];
  }

  _recursiveGet(field: any): any {
    if (field != null && field.indexOf('.') >= 0) {
      const [root, rest] = field.split('.', 2);
      const rootValue = this._recursiveGet(root);
      if (rootValue == null) {
        return rootValue;
      }
      return new Record(rootValue)._recursiveGet(rest);
    }
    return this.sourceObject[field];
  }

  get(field: any) {
    const value = this._recursiveGet(field);
    if (this.evaluated) {
      return value;
    }
    // the model should return the correct type for the field. For this simple model example,
    // we just cheat and use the shape of the value to determine it. Real implementations should
    // have a more sophisticated approach
    if (typeof value === 'string' && /\d{4}-\d{2}-\d{2}(T[\d\-.]+)?/.test(value)) {
      return this.getDate(field);
    }
    if (value != null && typeof value === 'object' && value.code != null && value.system != null) {
      return this.getCode(field);
    }
    if (value != null && typeof value === 'object' && (value.low != null || value.high != null)) {
      return this.getInterval(field);
    }
    return value;
  }

  getId() {
    return this.id;
  }

  getDate(field: any) {
    const val = this._recursiveGet(field);
    if (this.evaluated) {
      return val;
    }
    if (val != null) {
      return DT.DateTime.parse(val);
    } else {
      return null;
    }
  }

  getInterval(field: any) {
    const val = this._recursiveGet(field);
    if (this.evaluated) {
      return val;
    }
    if (val != null && typeof val === 'object') {
      const low = val.low != null ? DT.DateTime.parse(val.low) : null;
      const high = val.high != null ? DT.DateTime.parse(val.high) : null;
      return new DT.Interval(low, high);
    }
  }

  getDateOrInterval(field: any) {
    const val = this._recursiveGet(field);
    if (this.evaluated) {
      return val;
    }
    if (val != null && typeof val === 'object') {
      return this.getInterval(field);
    } else {
      return this.getDate(field);
    }
  }

  getCode(field: any) {
    const val = this._recursiveGet(field);
    if (this.evaluated) {
      return val;
    }
    if (val != null) {
      if (Array.isArray(val)) {
        return val.map(v => new DT.Code(v.code, v.system, v.version, v.display));
      } else if (typeof val === 'object') {
        return new DT.Code(val.code, val.system, val.version, val.display);
      }
    }
  }
}

export class Patient extends Record implements PatientObject {
  name?: string;
  gender?: string;
  birthDate?: DT.DateTime | null;
  records: { [recordType: string]: Record[] };

  constructor(sourceObject: any, evaluated = false) {
    super(sourceObject, evaluated);
    this.name = sourceObject.name;
    this.gender = sourceObject.gender;
    if (evaluated) {
      this.birthDate = sourceObject.birthDate;
    } else {
      this.birthDate =
        sourceObject.birthDate != null ? DT.DateTime.parse(sourceObject.birthDate) : undefined;
    }
    this.records = {};
    (sourceObject.records || []).forEach((r: any) => {
      if (this.records[r.recordType] == null) {
        this.records[r.recordType] = [];
      }
      this.records[r.recordType].push(new Record(r, evaluated));
    });
  }

  findRecords(profile: string | null): Record[] {
    if (profile == null) {
      return [];
    }

    const match = profile.match(
      /(\{https:\/\/github\.com\/cqframework\/cql-execution\/simple\})?(.*)/
    );

    if (match == null) {
      return [];
    }

    const recordType = match[2];
    if (recordType === 'Patient') {
      return [this];
    } else {
      return this.records[recordType] || [];
    }
  }
}

export class PatientSource implements DataProvider {
  patients: any[];
  current?: Patient;

  constructor(patients: any) {
    this.patients = patients;
    this.nextPatient();
  }

  currentPatient() {
    return this.current;
  }

  nextPatient() {
    const next = this.patients.shift();
    this.current = next ? new Patient(next) : undefined;
    return this.current;
  }

  getInstanceCreator(): InstanceCreator {
    return new SimpleInstanceCreator();
  }
}

const SIMPLE_CLASS_TYPES = [
  '{https://github.com/cqframework/cql-execution/simple}Record',
  '{https://github.com/cqframework/cql-execution/simple}Patient',
  '{https://github.com/cqframework/cql-execution/simple}Encounter',
  '{https://github.com/cqframework/cql-execution/simple}Condition',
  '{https://github.com/cqframework/cql-execution/simple}Medication'
];

class SimpleInstanceCreator implements InstanceCreator {
  canCreate(classType: string): boolean {
    return SIMPLE_CLASS_TYPES.includes(classType);
  }
  createInstance(classType: string, fieldValues: any) {
    if (!this.canCreate(classType)) {
      return null;
    }
    // add the 'recordType' field to support Record._typeHierarchy() above
    const recordType = classType.slice(53); // slice off '{https://github.com/cqframework/cql-execution/simple}'
    const obj = { ...fieldValues, recordType };
    return classType.endsWith('Patient') ? new Patient(obj, true) : new Record(obj, true);
  }
}
