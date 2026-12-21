import { Context } from '../runtime/context';
import {
  ELM_BOOLEAN_TYPE,
  ELM_INTEGER_TYPE,
  ELM_LONG_TYPE,
  ELM_DECIMAL_TYPE,
  ELM_STRING_TYPE
} from '../util/elmTypes';
import { Expression } from './expression';
import { Decimal } from '../datatypes/decimal';

export class Literal extends Expression {
  valueType: string;
  value: any;

  static from(json: any) {
    switch (json.valueType) {
      case ELM_BOOLEAN_TYPE:
        return new BooleanLiteral(json);
      case ELM_INTEGER_TYPE:
        return new IntegerLiteral(json);
      case ELM_LONG_TYPE:
        return new LongLiteral(json);
      case ELM_DECIMAL_TYPE:
        return new DecimalLiteral(json);
      case ELM_STRING_TYPE:
        return new StringLiteral(json);
      default:
        return new Literal(json);
    }
  }

  constructor(json: any) {
    super(json);
    this.valueType = json.valueType;
    this.value = json.value;
  }

  async exec(_ctx: Context) {
    return this.value;
  }
}

// The following are not defined in ELM, but helpful for execution

export class BooleanLiteral extends Literal {
  constructor(json: any) {
    super(json);
    this.value = this.value === 'true';
  }

  // Define a simple getter to allow type-checking of this class without instanceof
  // and in a way that survives minification (as opposed to checking constructor.name)
  get isBooleanLiteral() {
    return true;
  }

  async exec(_ctx: Context) {
    return this.value;
  }
}

export class IntegerLiteral extends Literal {
  constructor(json: any) {
    super(json);
    this.value = parseInt(this.value, 10);
  }

  // Define a simple getter to allow type-checking of this class without instanceof
  // and in a way that survives minification (as opposed to checking constructor.name)
  get isIntegerLiteral() {
    return true;
  }

  async exec(_ctx: Context) {
    return this.value;
  }
}

export class LongLiteral extends Literal {
  constructor(json: any) {
    super(json);
    this.value = BigInt(this.value);
  }

  // Define a simple getter to allow type-checking of this class without instanceof
  // and in a way that survives minification (as opposed to checking constructor.name)
  get isLongLiteral() {
    return true;
  }

  async exec(_ctx: Context) {
    return this.value;
  }
}

export class DecimalLiteral extends Literal {
  constructor(json: any) {
    super(json);
    this.value = Decimal.from(this.value).normalized();
  }

  // Define a simple getter to allow type-checking of this class without instanceof
  // and in a way that survives minification (as opposed to checking constructor.name)
  get isDecimalLiteral() {
    return true;
  }

  async exec(_ctx: Context) {
    return this.value;
  }
}

export class StringLiteral extends Literal {
  constructor(json: any) {
    super(json);
  }

  // Define a simple getter to allow type-checking of this class without instanceof
  // and in a way that survives minification (as opposed to checking constructor.name)
  get isStringLiteral() {
    return true;
  }

  async exec(_ctx: Context) {
    // ELM stores the already-unescaped string. Current translators write the
    // four-character value a\'b for the CQL literal 'a\\\'b'. Stripping a
    // backslash before a quote here would change that value. The workaround
    // for cqframework/clinical_quality_language#82 is no longer needed.
    return this.value;
  }
}
