/**
 * RxDB Database Manager
 *
 * Reproduction of migration issue from PointOfSales project.
 * Uses SQLite storage via rxdb-premium.
 *
 * Flow:
 * 1. createWithV0() - Creates DB with schema v0 and inserts seed data
 * 2. destroyDb() - Closes the DB (keeps data in memory for migration test)
 * 3. openWithV1() - Reopens DB with schema v1 → triggers migration 0→1
 */
import {
  addRxPlugin,
  createRxDatabase,
  removeRxDatabase,
  RxDatabase,
} from 'rxdb';
import {
  getRxStorageSQLite,
  getSQLiteBasicsQuickSQLite,
} from 'rxdb-premium/plugins/storage-sqlite';
import {open} from 'react-native-quick-sqlite';
import {RxDBMigrationPlugin} from 'rxdb/plugins/migration-schema';
import {RxDBUpdatePlugin} from 'rxdb/plugins/update';
import {RxDBQueryBuilderPlugin} from 'rxdb/plugins/query-builder';
import {RxDBDevModePlugin} from 'rxdb/plugins/dev-mode';
import {wrappedValidateAjvStorage} from 'rxdb/plugins/validate-ajv';

import billDesignV0 from './schema-v0';
import billDesignV1 from './schema-v1';

// Plugins
addRxPlugin(RxDBMigrationPlugin);
addRxPlugin(RxDBUpdatePlugin);
addRxPlugin(RxDBQueryBuilderPlugin);
addRxPlugin(RxDBDevModePlugin);

const DB_NAME = 'reproduce-migration-db';
const STORAGE = wrappedValidateAjvStorage({
  storage: getRxStorageSQLite({sqliteBasics: getSQLiteBasicsQuickSQLite(open)}),
});

let db: RxDatabase | null = null;

/**
 * Step 1: Create database with schema v0 and insert seed data
 */
export async function createWithV0(): Promise<string[]> {
  const logs: string[] = [];

  try {
    const log = (msg: string) => {
      console.log('[createWithV0]', msg);
      logs.push(msg);
    };

    log('Creating database with schema v0...');
    db = await createRxDatabase({
      name: DB_NAME,
      storage: STORAGE,
      multiInstance: false,
    });

    log('Adding bill_design collection (v0)...');
    await db.addCollections({
      bill_design: billDesignV0,
    });

    log('Inserting seed data...');
    const collection = db.collections.bill_design;
    await collection.bulkInsert([
      {id: 'bd-1', name: 'Default Design', active: true},
      {id: 'bd-2', name: 'Compact Design', active: false},
      {id: 'bd-3', name: 'Full Design', active: true},
    ]);

    const allDocs = await collection.find().exec();
    log(`V0 created with ${allDocs.length} documents`);
    allDocs.forEach((doc: any) => {
      log(`  - ${doc.id}: ${doc.name} (active: ${doc.active})`);
    });
  } catch (error: any) {
    console.error('[createWithV0] Error:', error.message);
    logs.push(`Error in createWithV0: ${error.message}`);
  }

  return logs;
}

/**
 * Step 2: Close the database
 */
export async function destroyDb(): Promise<string[]> {
  const logs: string[] = [];

  try {
    const log = (msg: string) => {
      console.log('[destroyDb]', msg);
      logs.push(msg);
    };

    if (db) {
      log('Closing database...');
      await db.close();
      db = null;
      log('Database closed');
    } else {
      log('No database to close');
    }
  } catch (error: any) {
    console.error('[destroyDb] Error:', error.message);
    logs.push(`Error closing: ${error.message}`);
  }

  return logs;
}

/**
 * Step 3: Reopen with schema v1 → triggers migration 0→1
 */
export async function openWithV1(): Promise<string[]> {
  const logs: string[] = [];

  try {
    const log = (msg: string) => {
      console.log('[openWithV1]', msg);
      logs.push(msg);
    };

    log('Opening database with schema v1...');
    db = await createRxDatabase({
      name: DB_NAME,
      storage: STORAGE,
      multiInstance: false,
    });

    log('Adding bill_design collection (v1) — migration will trigger...');
    await db.addCollections({
      bill_design: billDesignV1,
    });

    log('Migration completed! Checking data...');
    const collection = db.collections.bill_design;
    const allDocs = await collection.find().exec();
    log(`Found ${allDocs.length} documents after migration:`);
    allDocs.forEach((doc: any) => {
      log(
        `  - ${doc.id}: ${doc.name} (active: ${doc.active}, nota_number_daily_reset: ${doc.nota_number_daily_reset})`,
      );
    });
  } catch (error: any) {
    console.error('[openWithV1] Error:', error.message);
    console.error('[openWithV1] Stack:', error.stack?.split('\n').slice(0, 3).join('\n  '));
    logs.push(`Error in openWithV1: ${error.message}`);
    logs.push(
      `  Stack: ${error.stack?.split('\n').slice(0, 3).join('\n  ')}`,
    );
  }

  return logs;
}

/**
 * Load all documents from the bill_design collection
 */
export async function loadData(): Promise<string[]> {
  const logs: string[] = [];

  try {
    const log = (msg: string) => {
      console.log('[loadData]', msg);
      logs.push(msg);
    };

    if (!db) {
      log('No database open');
      return logs;
    }

    const collection = db.collections.bill_design;
    if (!collection) {
      log('No bill_design collection found');
      return logs;
    }

    const allDocs = await collection.find().exec();
    log(`Found ${allDocs.length} documents:`);
    allDocs.forEach((doc: any) => {
      log(`  - ${doc.id}: ${JSON.stringify(doc.toJSON())}`);
    });
  } catch (error: any) {
    console.error('[loadData] Error:', error.message);
    logs.push(`Error loading data: ${error.message}`);
  }

  return logs;
}

/**
 * Load tables/collections directly from SQLite
 */
export async function loadSqliteTables(): Promise<string[]> {
  const logs: string[] = [];

  try {
    const log = (msg: string) => {
      console.log('[loadSqliteTables]', msg);
      logs.push(msg);
    };

    log('Opening SQLite database directly...');
    const sqliteDb = open({name: DB_NAME});

    const result = sqliteDb.execute(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;",
    );

    const tables = result.rows?._array ?? [];
    if (tables.length === 0) {
      log('No tables found in SQLite database.');
      return logs;
    }

    log(`Found ${tables.length} tables:`);
    for (const table of tables) {
      const countResult = sqliteDb.execute(
        `SELECT COUNT(*) as cnt FROM "${table.name}";`,
      );
      const count = countResult.rows?._array[0]?.cnt ?? 0;
      log(`  - ${table.name} (${count} rows)`);
    }
  } catch (error: any) {
    console.error('[loadSqliteTables] Error:', error.message);
    logs.push(`Error: ${error.message}`);
  }

  return logs;
}

/**
 * Remove the database entirely (for reset)
 */
export async function removeDb(): Promise<string[]> {
  const logs: string[] = [];

  try {
    const log = (msg: string) => {
      console.log('[removeDb]', msg);
      logs.push(msg);
    };

    if (db) {
      await db.close();
      db = null;
    }
    log('Removing database...');
    await removeRxDatabase(DB_NAME, STORAGE, false);
    log('Database removed');
  } catch (error: any) {
    console.error('[removeDb] Error:', error.message);
    logs.push(`Error removing: ${error.message}`);
  }

  return logs;
}
