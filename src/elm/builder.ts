// Keep the live exports object because this module and expressions have a circular dependency.
// Otherwise, tsx fails when attempting to run this.
import E = require('./expressions');
import { typeIsArray } from '../util/util';

export function build(json: any): E.Expression | E.Expression[] | null {
  if (json == null) {
    return json;
  }

  if (typeIsArray(json)) {
    return (json as any[]).map(child => build(child) as E.Expression);
  }

  if (json.type === 'FunctionRef') {
    return new E.FunctionRef(json);
  } else if (json.type === 'Literal') {
    return E.Literal.from(json);
  } else if (functionExists(json.type)) {
    return constructByName(json.type, json);
  } else if (typeof json.type === 'string') {
    // An ELM type with no implementation. Evaluating it raises an error that names the type,
    // rather than the expression silently evaluating to null.
    return new E.UnimplementedExpression(json);
  } else {
    return null;
  }
}

function functionExists(name: string) {
  // @ts-ignore
  return Object.prototype.hasOwnProperty.call(E, name) && typeof E[name] === 'function';
}

function constructByName(name: string, json: any): E.Expression {
  // @ts-ignore
  return new E[name](json);
}
