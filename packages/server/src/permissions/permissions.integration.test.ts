/**
 * The permission sync against a real Postgres 18 or later, on the tables the README
 * documents: the suite runs that README's SQL as written, so the text an app pastes is
 * the text these tests prove. The scratch database and its roles come from
 * `testing/scratchDatabase.service.ts`.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { Permission } from './permissions.types.ts';

import { toAuditFunctionSql } from '../audit/to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from '../audit/to-audit-log-table-sql.util.ts';
import { toAuditTriggerSql } from '../audit/to-audit-trigger-sql.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import {
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  runAsRole,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { definePermissions } from './define-permissions.util.ts';
import { syncPermissions } from './sync-permissions.util.ts';

const SCRATCH = `server_permissions_1827_${SUFFIX}`;
const OWNER = `permissions_owner_${SUFFIX}`;
const APP = `permissions_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';

const TENANT_TABLES = [
  'memberships',
  'roles',
  'role_permissions',
  'user_roles',
];

const README_SQL = readFileSync(
  join(import.meta.dirname, '..', '..', 'README.md'),
  'utf8',
)
  .split('```sql\n')
  .slice(1)
  .map((block) => block.slice(0, block.indexOf('\n```')));

const readmeSql = (opening: string) => {
  const blocks = README_SQL.filter((block) => block.startsWith(opening));

  if (blocks.length !== 1) {
    throw new Error(
      `The README has ${String(blocks.length)} blocks opening with ${opening}.`,
    );
  }

  return String(blocks[0]);
};

const TABLES_SQL = readmeSql(`CREATE TABLE ${SCHEMA}.permissions (`);
const OWNER_ROLES_SQL = readmeSql(
  `INSERT INTO ${SCHEMA}.roles (tenant_id, key, name, is_system)\nSELECT`,
);

const migration = () => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.tenants (id uuid PRIMARY KEY, key text NOT NULL UNIQUE, name text NOT NULL);
CREATE TABLE ${SCHEMA}.memberships (
  ${TENANT_ID_COLUMN_SQL} REFERENCES ${SCHEMA}.tenants (id),
  user_id uuid NOT NULL,
  status text NOT NULL,
  PRIMARY KEY (tenant_id, user_id)
);
${TABLES_SQL}
${TENANT_TABLES.map((table) => toRowSecuritySql({ schema: SCHEMA, table })).join('\n')}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: TENANT_TABLES })}
GRANT SELECT ON ${SCHEMA}.permissions TO ${APP};
SET ROLE ${OWNER};
${toAuditLogTableSql({ role: APP, schema: SCHEMA })}
${toAuditFunctionSql({ schema: SCHEMA })}
${toAuditTriggerSql({ key: ['key'], schema: SCHEMA, table: 'permissions' })}
${toAuditTriggerSql({ key: ['id'], schema: SCHEMA, table: 'roles' })}
${toAuditTriggerSql({ key: ['role_id', 'permission_key'], schema: SCHEMA, table: 'role_permissions' })}
${toAuditTriggerSql({ key: ['user_id', 'role_id'], schema: SCHEMA, table: 'user_roles' })}
RESET ROLE;`;

const FIRST = definePermissions({
  invoices: ['create', 'read'],
  project_notes: ['read', 'update'],
});

const WITHOUT_UPDATE = definePermissions({
  invoices: ['create', 'read'],
  project_notes: ['read'],
});

type PermissionRow = {
  readonly action: string;
  readonly key: string;
  readonly resource: string;
  readonly retired: boolean;
};

const readPermissions = async () => {
  const { rows } = await getPool().query<PermissionRow>(
    `SELECT key, resource, action, retired_at IS NOT NULL AS retired
     FROM ${SCHEMA}.permissions ORDER BY key`,
  );

  return rows;
};

const readRetiredKeys = async () => {
  const rows = await readPermissions();

  return rows.filter(({ retired }) => retired).map(({ key }) => key);
};

const readVersions = async () => {
  const { rows } = await getPool().query<{
    readonly key: string;
    readonly version: string;
  }>(
    `SELECT key, xmin::text AS version FROM ${SCHEMA}.permissions ORDER BY key`,
  );

  return rows;
};

const readLog = async () => {
  const { rows } = await getPool().query<{
    readonly action: string;
    readonly actor_kind: string;
    readonly row_key: unknown;
  }>(
    `SELECT action, actor_kind, row_key FROM ${SCHEMA}.audit_log
     WHERE table_name = 'permissions' ORDER BY at, id`,
  );

  return rows;
};

type SyncAsArgs = {
  readonly permissions: readonly Permission[];
  readonly role?: string;
  readonly settings?: Readonly<Record<string, string>>;
};

const syncAs = ({ permissions, role = OWNER, settings }: SyncAsArgs) =>
  runAsRole({
    role,
    run: (tx: TransactionClient) =>
      syncPermissions({ permissions, schema: SCHEMA, tx }),
    settings,
  });

describe.runIf(DATABASE_URL)('syncPermissions against Postgres', () => {
  useScratchDatabase({
    migration,
    name: SCRATCH,
    owner: OWNER,
    roles: [APP],
  });

  beforeEach(async () => {
    await getPool().query(`
      TRUNCATE ${SCHEMA}.audit_log, ${SCHEMA}.user_roles, ${SCHEMA}.role_permissions,
        ${SCHEMA}.roles, ${SCHEMA}.permissions, ${SCHEMA}.memberships, ${SCHEMA}.tenants;
      INSERT INTO ${SCHEMA}.tenants (id, key, name) VALUES
        ('${TENANT_A}', 'a', 'Tenant A'), ('${TENANT_B}', 'b', 'Tenant B');
      INSERT INTO ${SCHEMA}.memberships (tenant_id, user_id, status) VALUES
        ('${TENANT_A}', '${USER_1}', 'active'), ('${TENANT_B}', '${USER_1}', 'active');`);
  });

  it('inserts every declared key with its resource and action in their own columns', async () => {
    await expect(syncAs({ permissions: FIRST })).resolves.toEqual({
      added: [
        'create_invoices',
        'read_invoices',
        'read_project_notes',
        'update_project_notes',
      ],
      retired: [],
      updated: [],
    });
    expect(await readPermissions()).toEqual([
      {
        action: 'create',
        key: 'create_invoices',
        resource: 'invoices',
        retired: false,
      },
      {
        action: 'read',
        key: 'read_invoices',
        resource: 'invoices',
        retired: false,
      },
      {
        action: 'read',
        key: 'read_project_notes',
        resource: 'project_notes',
        retired: false,
      },
      {
        action: 'update',
        key: 'update_project_notes',
        resource: 'project_notes',
        retired: false,
      },
    ]);
  });

  it('writes nothing on a second sync with the same list', async () => {
    await syncAs({ permissions: FIRST });
    const versions = await readVersions();
    const log = await readLog();

    await expect(syncAs({ permissions: FIRST })).resolves.toEqual({
      added: [],
      retired: [],
      updated: [],
    });
    expect(await readVersions()).toEqual(versions);
    expect(await readLog()).toEqual(log);
  });

  it('sets retired_at on a removed key and clears it when the key returns', async () => {
    await syncAs({ permissions: FIRST });

    await expect(syncAs({ permissions: WITHOUT_UPDATE })).resolves.toEqual({
      added: [],
      retired: ['update_project_notes'],
      updated: [],
    });
    expect(await readRetiredKeys()).toEqual(['update_project_notes']);

    const versions = await readVersions();

    await expect(syncAs({ permissions: WITHOUT_UPDATE })).resolves.toEqual({
      added: [],
      retired: [],
      updated: [],
    });
    expect(await readVersions()).toEqual(versions);

    await expect(syncAs({ permissions: FIRST })).resolves.toEqual({
      added: [],
      retired: [],
      updated: ['update_project_notes'],
    });
    expect(await readRetiredKeys()).toEqual([]);
  });

  it('keeps the grants of a retired key, so a key that returns finds them', async () => {
    await syncAs({ permissions: FIRST });
    await runAsRole({
      role: APP,
      run: (tx) =>
        tx.query(
          `WITH role AS (
             INSERT INTO ${SCHEMA}.roles (key, name) VALUES ('editor', 'Editor') RETURNING id
           )
           INSERT INTO ${SCHEMA}.role_permissions (role_id, permission_key)
           SELECT id, 'update_project_notes' FROM role`,
        ),
      settings: { 'app.tenant_id': TENANT_A },
    });

    await syncAs({ permissions: WITHOUT_UPDATE });
    await syncAs({ permissions: FIRST });

    const { rows } = await getPool().query(
      `SELECT permission_key FROM ${SCHEMA}.role_permissions`,
    );

    expect(rows).toEqual([{ permission_key: 'update_project_notes' }]);
  });

  it('rewrites a key declared under a different resource and action that make it', async () => {
    await syncAs({ permissions: definePermissions({ notes: ['read_own'] }) });

    await expect(
      syncAs({ permissions: definePermissions({ own_notes: ['read'] }) }),
    ).resolves.toEqual({ added: [], retired: [], updated: ['read_own_notes'] });
    expect(await readPermissions()).toEqual([
      {
        action: 'read',
        key: 'read_own_notes',
        resource: 'own_notes',
        retired: false,
      },
    ]);
  });

  it('logs the sync as the system, over the actor the transaction had', async () => {
    await syncAs({
      permissions: definePermissions({ invoices: ['read'] }),
      settings: { 'app.actor_id': USER_1, 'app.actor_kind': 'user' },
    });
    await syncAs({ permissions: definePermissions({ notes: ['read'] }) });

    expect(await readLog()).toEqual([
      {
        action: 'insert',
        actor_kind: 'system',
        row_key: { key: 'read_invoices' },
      },
      {
        action: 'insert',
        actor_kind: 'system',
        row_key: { key: 'read_notes' },
      },
      {
        action: 'update',
        actor_kind: 'system',
        row_key: { key: 'read_invoices' },
      },
    ]);
  });

  it('is refused for the app role, which may only read the keys', async () => {
    await expect(
      syncAs({ permissions: FIRST, role: APP }),
    ).rejects.toMatchObject({
      cause: expect.objectContaining({ code: '42501' }),
    });
    await expect(
      runAsRole({
        role: APP,
        run: (tx) =>
          tx.query(`SELECT count(*)::int AS count FROM ${SCHEMA}.permissions`),
      }),
    ).resolves.toMatchObject({ rows: [{ count: 0 }] });
  });

  it('refuses a key the documented check does not make', async () => {
    await expect(
      getPool().query(
        `INSERT INTO ${SCHEMA}.permissions (key, resource, action) VALUES ('read_notes', 'project_notes', 'read')`,
      ),
    ).rejects.toMatchObject({ code: '23514' });
  });

  it('refuses a role held across tenants through the composite keys', async () => {
    await expect(
      runAsRole({
        role: APP,
        run: async (tx) => {
          const { rows } = await tx.query<{ readonly id: string }>(
            `INSERT INTO ${SCHEMA}.roles (tenant_id, key, name) VALUES ($1, 'editor', 'Editor') RETURNING id`,
            [TENANT_A],
          );

          await tx.query("SELECT set_config('app.tenant_id', $1, true)", [
            TENANT_B,
          ]);
          await tx.query(
            `INSERT INTO ${SCHEMA}.user_roles (user_id, role_id) VALUES ($1, $2)`,
            [USER_1, rows[0]?.id],
          );
        },
        settings: { 'app.tenant_id': TENANT_A },
      }),
    ).rejects.toMatchObject({ code: '23503' });
  });

  it('gives each tenant one owner system role, however often the migration runs', async () => {
    await getPool().query(OWNER_ROLES_SQL);
    await getPool().query(OWNER_ROLES_SQL);

    const { rows } = await getPool().query(
      `SELECT tenant_id::text AS tenant_id, key, is_system FROM ${SCHEMA}.roles ORDER BY tenant_id`,
    );

    expect(rows).toEqual([
      { is_system: true, key: 'owner', tenant_id: TENANT_A },
      { is_system: true, key: 'owner', tenant_id: TENANT_B },
    ]);
  });
});

requireDatabaseUnderCi('permission');
