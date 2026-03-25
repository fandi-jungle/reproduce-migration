/**
 * Schema Version 0 - Initial schema
 * Used to create the database with initial data before migration test
 */
import { RxJsonSchema, RxCollectionCreator } from 'rxdb';

export type BillDesignDoc = {
  id: string;
  name: string;
  active: boolean;
};

const schemaV0: RxJsonSchema<BillDesignDoc> = {
  version: 0,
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
  },
  required: ['id', 'name', 'active'],
};

export const billDesignV0: RxCollectionCreator<BillDesignDoc> = {
  schema: schemaV0,
};

export default billDesignV0;
