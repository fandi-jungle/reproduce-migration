/**
 * Schema Version 1 - Added 'nota_number_daily_reset' field
 * Mirrors the RxBillDesign migration pattern from PointOfSales
 */
import { RxJsonSchema, RxCollectionCreator } from 'rxdb';

export type BillDesignDocV1 = {
  id: string;
  name: string;
  active: boolean;
  nota_number_daily_reset: boolean;
};

const schemaV1: RxJsonSchema<BillDesignDocV1> = {
  version: 1,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      maxLength: 100,
    },
    name: {
      type: 'string',
    },
    active: {
      type: 'boolean',
    },
    nota_number_daily_reset: {
      type: 'boolean',
      default: false,
    },
  },
  required: ['id', 'name', 'active'],
};

export const billDesignV1: RxCollectionCreator<BillDesignDocV1> = {
  schema: schemaV1,
  migrationStrategies: {
    1: (oldDoc: any) => {
      if (
        oldDoc.nota_number_daily_reset === null ||
        oldDoc.nota_number_daily_reset === undefined
      ) {
        oldDoc.nota_number_daily_reset = false;
      }
      return oldDoc;
    },
  },
};

export default billDesignV1;
