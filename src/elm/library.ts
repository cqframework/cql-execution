import { Parameter } from '../types/runtime.types';
import {
  ExpressionDef,
  FunctionDef,
  ParameterDef,
  ValueSetDef,
  CodeSystemDef,
  CodeDef,
  ConceptDef
} from './expressions';

export class Library {
  source: any;
  name?: string;
  version?: string;
  usings: any;
  parameters: Parameter;
  codesystems: any;
  valuesets: any;
  codes: any;
  concepts: any;
  expressions: any;
  functions: any;
  includes: any;

  constructor(json: any, libraryManager?: any) {
    this.source = json;
    // identifier
    this.name = json.library.identifier?.id;
    this.version = json.library.identifier?.version;
    // translation errors
    assertNoTranslationErrors(json, this.name, this.version);
    // usings
    const usingDefs = (json.library.usings && json.library.usings.def) || [];
    this.usings = usingDefs
      .filter((u: any) => u.localIdentifier !== 'System')
      .map((u: any) => {
        return { name: u.localIdentifier, version: u.version };
      });
    // parameters
    const paramDefs = (json.library.parameters && json.library.parameters.def) || [];
    this.parameters = {};
    for (const param of paramDefs) {
      this.parameters[param.name] = new ParameterDef(param);
    }
    // code systems
    const csDefs = (json.library.codeSystems && json.library.codeSystems.def) || [];
    this.codesystems = {};
    for (const codesystem of csDefs) {
      this.codesystems[codesystem.name] = new CodeSystemDef(codesystem);
    }
    // value sets
    const vsDefs = (json.library.valueSets && json.library.valueSets.def) || [];
    this.valuesets = {};
    for (const valueset of vsDefs) {
      this.valuesets[valueset.name] = new ValueSetDef(valueset);
    }
    // codes
    const codeDefs = (json.library.codes && json.library.codes.def) || [];
    this.codes = {};
    for (const code of codeDefs) {
      this.codes[code.name] = new CodeDef(code);
    }
    // concepts
    const conceptDefs = (json.library.concepts && json.library.concepts.def) || [];
    this.concepts = {};
    for (const concept of conceptDefs) {
      this.concepts[concept.name] = new ConceptDef(concept);
    }
    // expressions
    const exprDefs = (json.library.statements && json.library.statements.def) || [];
    this.expressions = {};
    this.functions = {};
    for (const expr of exprDefs) {
      if (expr.type === 'FunctionDef') {
        if (!this.functions[expr.name]) {
          this.functions[expr.name] = [];
        }
        this.functions[expr.name].push(new FunctionDef(expr));
      } else {
        this.expressions[expr.name] = new ExpressionDef(expr);
      }
    }
    // includes
    const inclDefs = (json.library.includes && json.library.includes.def) || [];
    this.includes = {};
    for (const incl of inclDefs) {
      if (libraryManager) {
        this.includes[incl.localIdentifier] = libraryManager.resolve(incl.path, incl.version);
      }
    }
  }

  getFunction(identifier: string) {
    return this.functions[identifier];
  }

  get(identifier: string) {
    return (
      this.expressions[identifier] || this.includes[identifier] || this.getFunction(identifier)
    );
  }

  getValueSet(identifier: string, libraryName: string) {
    if (libraryName && this.includes[libraryName]) {
      return this.includes[libraryName].valuesets[identifier];
    } else if (libraryName == null || libraryName === this.name) {
      return this.valuesets[identifier];
    }
  }

  getCodeSystem(identifier: string, libraryName?: string) {
    if (libraryName && this.includes[libraryName]) {
      return this.includes[libraryName].codesystems[identifier];
    } else if (libraryName == null || libraryName === this.name) {
      return this.codesystems[identifier];
    }
  }

  getCode(identifier: string) {
    return this.codes[identifier];
  }

  getConcept(identifier: string) {
    return this.concepts[identifier];
  }

  getParameter(name: string) {
    return this.parameters[name];
  }
}

const MAX_REPORTED_TRANSLATION_ERRORS = 5;

/**
 * Throws an error if the ELM has annotations for CQL-to-ELM translation errors. The translator
 * still writes ELM when the CQL has errors, but replaces each definition it could not translate
 * with a Null expression. Executing that ELM would return null for those definitions (and for
 * anything computed from them) without any indication that the logic was never translated.
 */
function assertNoTranslationErrors(json: any, name?: string, version?: string) {
  const annotations = json.library.annotation;
  if (!Array.isArray(annotations)) {
    return;
  }
  const errors = annotations.filter(
    (a: any) => a?.type === 'CqlToElmError' && a.errorSeverity === 'error'
  );
  if (errors.length === 0) {
    return;
  }
  const messages = errors.slice(0, MAX_REPORTED_TRANSLATION_ERRORS).map((e: any) => {
    const position = e.startLine != null ? `[${e.startLine}:${e.startChar ?? 0}] ` : '';
    return `${position}${e.message}`;
  });
  if (errors.length > messages.length) {
    messages.push(`(${errors.length - messages.length} more)`);
  }
  const identifier = `${name ?? '(unknown)'}${version ? `|${version}` : ''}`;
  throw new Error(
    `Library ${identifier} has ${errors.length} CQL-to-ELM translation ` +
      `${errors.length === 1 ? 'error' : 'errors'} and cannot be executed: ${messages.join(' ')}`
  );
}
