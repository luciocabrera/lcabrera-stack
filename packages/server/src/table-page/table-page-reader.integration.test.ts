/**
 * The table-page reader inside a caller's transaction, against a real Postgres 18 or later
 * with forced row-level security: whether every read sees the tenant, the uncommitted rows
 * and the uncommitted DDL of the transaction it was handed is a claim only the server can
 * answer. The scratch database and its two roles come from `testing/scratchDatabase.service.ts`;
 * the pool gets a second connection, so a read that escapes the transaction lands on it and
 * shows up as the wrong rows rather than as a wait for the connection the transaction holds.
 */

import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { closePool, getPool } from '../db/get-pool.util.ts';
import { withTenant } from '../db/with-tenant.util.ts';
import {
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { createTablePageReader } from './create-table-page-reader.util.ts';

const SCRATCH = `server_table_page_1935_${SUFFIX}`;
const OWNER = `table_page_owner_${SUFFIX}`;
const APP = `table_page_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const OTHER_TENANTS_ID = 4;

type Item = {
  readonly id: number;
  readonly label: string;
  readonly status: string;
};

const migration = () => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.items (
  ${TENANT_ID_COLUMN_SQL},
  id serial PRIMARY KEY,
  label text NOT NULL,
  status text NOT NULL
);
${toRowSecuritySql({ schema: SCHEMA, table: 'items' })}
RESET ROLE;
${toAppRoleSql({
  owner: OWNER,
  role: APP,
  schema: SCHEMA,
  sequences: ['items_id_seq'],
  tables: ['items'],
})}`;

const seed = () =>
  getPool().query(`
    TRUNCATE ${SCHEMA}.items RESTART IDENTITY;
    INSERT INTO ${SCHEMA}.items (tenant_id, label, status) VALUES
      ('${TENANT_A}', 'a1', 'open'),
      ('${TENANT_A}', 'a2', 'open'),
      ('${TENANT_A}', 'a3', 'closed'),
      ('${TENANT_B}', 'b1', 'open'),
      ('${TENANT_B}', 'b2', 'closed');
  `);

const TARGET = {
  allowedColumns: ['id', 'label', 'status'],
  schema: SCHEMA,
  table: 'items',
};

const items = createTablePageReader<Item, 'id'>({
  pagePath: '/items/page',
  primaryKey: 'id',
  target: TARGET,
});

const STATUS_GROUPING = {
  aggregates: [{ columnKey: 'status', fn: 'count' }],
  keys: ['status'],
  mode: 'flat',
  periods: {},
} as const;

const ROLLED_BACK = new Error('rolled back on purpose');

const asApp = async (tx: TransactionClient) => {
  await tx.query("SELECT set_config('role', $1, true)", [APP]);
};

const pageRequest = () =>
  new Request('http://localhost/items/page?limit=10&skip=0');

const readLabels = async (response: Response) => {
  const page = (await response.json()) as {
    readonly data: readonly Item[];
    readonly total?: number;
  };

  return { labels: page.data.map(({ label }) => label), total: page.total };
};

const trackConcurrency = (tx: TransactionClient) => {
  const tracked = { inFlight: 0, peak: 0, queries: 0 };
  const client = {
    query: async (...call: readonly [string, unknown[]?]) => {
      tracked.inFlight += 1;
      tracked.queries += 1;
      tracked.peak = Math.max(tracked.peak, tracked.inFlight);

      try {
        return await tx.query(...call);
      } finally {
        tracked.inFlight -= 1;
      }
    },
  } as unknown as TransactionClient;

  return { client, tracked };
};

type RolledBackArgs = {
  readonly run: (tx: TransactionClient) => Promise<void>;
  readonly tenantId: string;
};

const rolledBack = async ({ run, tenantId }: RolledBackArgs) =>
  expect(
    withTenant({
      run: async (tx) => {
        await run(tx);
        throw ROLLED_BACK;
      },
      tenantId,
    }),
  ).rejects.toBe(ROLLED_BACK);

requireDatabaseUnderCi('table-page reader');

describe.runIf(DATABASE_URL)(
  'the table-page reader in a caller’s transaction',
  () => {
    useScratchDatabase({
      migration,
      name: SCRATCH,
      owner: OWNER,
      roles: [APP],
    });

    beforeAll(async () => {
      await closePool();
      vi.stubEnv('DB_POOL_MAX', '2');
    });

    beforeEach(seed);

    it('answers a page request with the tenant’s rows and none of another tenant’s', async () => {
      const page = await withTenant({
        run: async (tx) => {
          await asApp(tx);

          return readLabels(
            await items
              .inTransaction({ tx })
              .pageLoader({ request: pageRequest() }),
          );
        },
        tenantId: TENANT_A,
      });

      expect(page).toStrictEqual({ labels: ['a1', 'a2', 'a3'], total: 3 });
    });

    it('scopes every read to the tenant the transaction names', async () => {
      const page = await withTenant({
        run: async (tx) => {
          await asApp(tx);

          return readLabels(
            await items
              .inTransaction({ tx })
              .pageLoader({ request: pageRequest() }),
          );
        },
        tenantId: TENANT_B,
      });

      expect(page).toStrictEqual({ labels: ['b1', 'b2'], total: 2 });
    });

    it('counts, groups and deletes in the transaction it was handed', async () => {
      await rolledBack({
        run: async (tx) => {
          await asApp(tx);

          const inserted = await tx.query<{ readonly id: number }>(
            `INSERT INTO ${SCHEMA}.items (label, status) VALUES ('a4', 'draft') RETURNING id`,
          );
          const reads = items.inTransaction({ tx });
          const page = await reads.selectPage({
            filters: [],
            includeTotal: true,
            limit: 10,
            offset: 0,
            sort: [{ column: 'id', direction: 'asc' }],
          });
          const grouped = await reads.selectPage({
            filters: [],
            grouping: STATUS_GROUPING,
            includeTotal: true,
            limit: 10,
            offset: 0,
            sort: [],
          });

          expect(page.data.map((row) => (row as Item).label)).toStrictEqual([
            'a1',
            'a2',
            'a3',
            'a4',
          ]);
          expect(page.total).toBe(4);
          expect(grouped.error).toBeUndefined();
          expect(grouped.total).toBe(3);

          await reads.deleteRow(Number(inserted.rows[0]?.id));

          const { rows } = await tx.query<{ readonly label: string }>(
            `SELECT label FROM ${SCHEMA}.items ORDER BY id`,
          );

          expect(rows.map(({ label }) => label)).toStrictEqual([
            'a1',
            'a2',
            'a3',
          ]);
        },
        tenantId: TENANT_A,
      });

      const { rows } = await getPool().query<{ readonly label: string }>(
        `SELECT label FROM ${SCHEMA}.items ORDER BY id`,
      );

      expect(rows.map(({ label }) => label)).toStrictEqual([
        'a1',
        'a2',
        'a3',
        'b1',
        'b2',
      ]);
    });

    it('deletes none of another tenant’s rows', async () => {
      await withTenant({
        run: async (tx) => {
          await asApp(tx);
          await items.inTransaction({ tx }).deleteRow(OTHER_TENANTS_ID);
        },
        tenantId: TENANT_A,
      });

      const { rows } = await getPool().query<{ readonly id: number }>(
        `SELECT id FROM ${SCHEMA}.items WHERE id = $1`,
        [OTHER_TENANTS_ID],
      );

      expect(rows).toHaveLength(1);
    });

    it('reads the grouping capabilities in the transaction it was handed', async () => {
      const drafts = createTablePageReader<Item, 'id'>({
        primaryKey: 'id',
        target: {
          ...TARGET,
          allowedColumns: [...TARGET.allowedColumns, 'note'],
        },
      });

      await rolledBack({
        run: async (tx) => {
          await tx.query(`ALTER TABLE ${SCHEMA}.items ADD COLUMN note text`);
          await asApp(tx);

          const reads = drafts.inTransaction({ tx });

          expect(
            Object.keys(await reads.selectGroupingCapabilities()),
          ).toContain('note');
          expect(
            Object.keys(await reads.source.resolveGroupingCapabilities()),
          ).toContain('note');
        },
        tenantId: TENANT_A,
      });

      expect(
        Object.keys(await drafts.selectGroupingCapabilities()),
      ).not.toContain('note');
    });

    it('sends the client one query at a time', async () => {
      await rolledBack({
        run: async (tx) => {
          await asApp(tx);

          const { client, tracked } = trackConcurrency(tx);
          const reads = items.inTransaction({ tx: client });

          await reads.pageLoader({ request: pageRequest() });
          await reads.selectPage({
            filters: [],
            grouping: { ...STATUS_GROUPING, keys: ['status', 'label'] },
            includeTotal: true,
            limit: 10,
            offset: 0,
            sort: [],
          });

          expect(tracked.queries).toBeGreaterThan(2);
          expect(tracked.peak).toBe(1);
        },
        tenantId: TENANT_A,
      });
    });
  },
);
