import { Code, CodeSystem, Concept, CQLValueSet, Quantity, Ratio } from '../datatypes/datatypes';
import { InstanceCreator } from '../types/cql-patient.interfaces';
import {
  ELM_QUANTITY_TYPE,
  ELM_CODE_TYPE,
  ELM_CONCEPT_TYPE,
  ELM_CODESYSTEM_TYPE,
  ELM_VALUESET_TYPE,
  ELM_RATIO_TYPE
} from '../util/elmTypes';

const TYPE_MAPPINGS: Record<string, (obj: any) => any> = {
  [ELM_QUANTITY_TYPE]: obj => new Quantity(obj.value, obj.unit),
  [ELM_CODE_TYPE]: obj => new Code(obj.code, obj.system, obj.version, obj.display),
  [ELM_CONCEPT_TYPE]: obj => new Concept(obj.codes, obj.display),
  [ELM_CODESYSTEM_TYPE]: obj => new CodeSystem(obj.id, obj.version, obj.name),
  [ELM_VALUESET_TYPE]: obj => new CQLValueSet(obj.id, obj.version, obj.name, obj.codesystems),
  [ELM_RATIO_TYPE]: obj => new Ratio(obj.numerator, obj.denominator)
};

class SystemInstanceCreator implements InstanceCreator {
  canCreate(classType: string): boolean {
    return TYPE_MAPPINGS.hasOwnProperty(classType);
  }
  createInstance(classType: string, obj: any) {
    if (!this.canCreate(classType)) {
      return null;
    }
    return TYPE_MAPPINGS[classType].apply(null, [obj]);
  }
}

// Singleton instance, just to make deduplication cleaner in JS Set()
export const SYSTEM_INSTANCE_CREATOR = new SystemInstanceCreator();
