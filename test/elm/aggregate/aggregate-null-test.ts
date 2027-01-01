import should from 'should';
import setup from '../../setup';

const q = (value: any, unit: string) => ({ type: 'Quantity', value, unit });
const nullExpr = { type: 'Null' };
const list = (...element: any[]) => ({ type: 'List', element });

const elm = {
  library: {
    identifier: { id: 'AggregateNullTest', version: '1' },
    schemaIdentifier: { id: 'urn:hl7-org:elm', version: 'r1' },
    usings: {
      def: [{ localIdentifier: 'System', uri: 'urn:hl7-org:elm-types:r1' }]
    },
    statements: {
      def: [
        {
          name: 'MedianAllNull',
          context: 'Patient',
          accessLevel: 'Public',
          expression: { type: 'Median', source: list(nullExpr, nullExpr, nullExpr) }
        },
        {
          name: 'MedianAllNullDec',
          context: 'Patient',
          accessLevel: 'Public',
          expression: { type: 'Median', source: list(nullExpr, nullExpr) }
        },
        {
          name: 'ModeAllNull',
          context: 'Patient',
          accessLevel: 'Public',
          expression: { type: 'Mode', source: list(nullExpr, nullExpr, nullExpr) }
        },
        {
          name: 'ModeAllNullDec',
          context: 'Patient',
          accessLevel: 'Public',
          expression: { type: 'Mode', source: list(nullExpr, nullExpr) }
        },
        {
          name: 'ModeNullFirst',
          context: 'Patient',
          accessLevel: 'Public',
          expression: {
            type: 'Mode',
            source: list(nullExpr, q(5, 'mg'), q(5, 'mg'), q(7, 'mg'))
          }
        },
        {
          name: 'ModeNullLast',
          context: 'Patient',
          accessLevel: 'Public',
          expression: {
            type: 'Mode',
            source: list(q(5, 'mg'), q(5, 'mg'), q(7, 'mg'), nullExpr)
          }
        }
      ]
    }
  }
};

describe('AggregateNullTest', () => {
  beforeEach(function () {
    setup(this, { AggregateNullTest: elm });
  });

  it('should return null from Median when every element is null', async function () {
    should(await this.medianAllNull.exec(this.ctx)).be.null();
  });

  it('should return null from Median on an all-null Decimal list', async function () {
    should(await this.medianAllNullDec.exec(this.ctx)).be.null();
  });

  it('should return null from Mode when every element is null', async function () {
    should(await this.modeAllNull.exec(this.ctx)).be.null();
  });

  it('should return null from Mode on an all-null Decimal list', async function () {
    should(await this.modeAllNullDec.exec(this.ctx)).be.null();
  });

  it('should return the mode of a Quantity list whose first element is null', async function () {
    const mode = await this.modeNullFirst.exec(this.ctx);
    mode.isQuantity.should.be.true();
    mode.value.should.equalDecimal(5);
    mode.unit.should.equal('mg');
  });

  it('should return the mode of a Quantity list whose last element is null', async function () {
    const mode = await this.modeNullLast.exec(this.ctx);
    mode.isQuantity.should.be.true();
    mode.value.should.equalDecimal(5);
    mode.unit.should.equal('mg');
  });
});
