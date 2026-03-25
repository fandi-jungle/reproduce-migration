# [Bug]: SQLite storage throws "no such table: main.plugin-local-documents-{collection}-0" during schema migration

## Description

When using `getRxStorageSQLite` (from `rxdb-premium`) with `react-native-quick-sqlite` as the SQLite backend, performing a schema migration from v0 to v1 fails with:

```
[react-native-quick-sqlite] SQL execution error: no such table: main.plugin-local-documents-bill_design-0
```

The error occurs during `addCollections()` when opening the database with the v1 schema after it was previously created with v0. The main collection table (`bill_design-0`) is created successfully, but the corresponding **local-documents table** (`plugin-local-documents-bill_design-0`) appears to not be created during initial database setup, causing the migration to fail when it tries to read from it.

## Steps to Reproduce

1. Create a database with SQLite storage and add a collection with schema version 0
2. Insert some documents
3. Close the database (`db.close()`)
4. Reopen the database and add the same collection with schema version 1 (with `migrationStrategies` defined)
5. Migration fails with the error above

### Minimal reproduction code

**Schema v0:**
```ts
const schemaV0 = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string' },
    active: { type: 'boolean' },
  },
  required: ['id', 'name', 'active'],
};
```

**Schema v1** (adds `nota_number_daily_reset` field):
```ts
const schemaV1 = {
  version: 1,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string' },
    active: { type: 'boolean' },
    nota_number_daily_reset: { type: 'boolean', default: false },
  },
  required: ['id', 'name', 'active'],
};

const collectionV1 = {
  schema: schemaV1,
  migrationStrategies: {
    1: (oldDoc) => {
      if (oldDoc.nota_number_daily_reset == null) {
        oldDoc.nota_number_daily_reset = false;
      }
      return oldDoc;
    },
  },
};
```

**Database setup:**
```ts
import { createRxDatabase, addRxPlugin } from 'rxdb';
import { getRxStorageSQLite, getSQLiteBasicsQuickSQLite } from 'rxdb-premium/plugins/storage-sqlite';
import { open } from 'react-native-quick-sqlite';
import { RxDBMigrationPlugin } from 'rxdb/plugins/migration-schema';

addRxPlugin(RxDBMigrationPlugin);

const storage = getRxStorageSQLite({
  sqliteBasics: getSQLiteBasicsQuickSQLite(open),
});

// Step 1: Create with v0
const db = await createRxDatabase({ name: 'test-db', storage, multiInstance: false });
await db.addCollections({ bill_design: { schema: schemaV0 } });
await db.collections.bill_design.bulkInsert([
  { id: 'bd-1', name: 'Default Design', active: true },
]);

// Step 2: Close
await db.close();

// Step 3: Reopen with v1 — ERROR occurs here
const db2 = await createRxDatabase({ name: 'test-db', storage, multiInstance: false });
await db2.addCollections({ bill_design: collectionV1 }); // 💥 throws "no such table: main.plugin-local-documents-bill_design-0"
```

## Expected Behavior

The migration from schema v0 to v1 should complete successfully. The `plugin-local-documents-bill_design-0` table should either:
- Be created during initial database/collection setup (alongside `bill_design-0`), or
- Be created on-demand before being queried during the migration process

## Actual Behavior

The migration throws:
```
[react-native-quick-sqlite] SQL execution error: no such table: main.plugin-local-documents-bill_design-0
```

The `plugin-local-documents` storage instance table is never created in SQLite, but the migration process attempts to query it.

## Environment

| Package | Version |
|---|---|
| `rxdb` | ^16.19.1 |
| `rxdb-premium` | ^16.21.1 |
| `react-native` | 0.75.3 |
| `react-native-quick-sqlite` | ^8.2.7 |
| `rxjs` | ^7.8.1 |

- **Platform:** React Native (iOS / Android)
- **RxDB Plugins used:** `migration-schema`, `update`, `query-builder`, `dev-mode`, `validate-ajv`

## Reproduction Repository

https://github.com/user/reproduce-migration *(update with actual repo URL)*

## Additional Context

- The `RxDBLocalDocumentsPlugin` is **not** explicitly added — this may be the root cause, but the error message does not indicate that the plugin is missing. Instead, it fails at the SQLite level trying to access a table that was never created.
- The error originates from `createWithV0()` / `openWithV1()` flow in the reproduction app, which simulates a real-world app upgrade scenario.
- The table naming follows the pattern: `plugin-local-documents-{collectionName}-{schemaVersion}` (constructed by RxDB's local-documents helper combined with the SQLite storage versioned table naming).
