/**
 * The change-log reader against a real Postgres 18 or later: paging over equal times, the
 * tenant condition and the parent lookup are claims about what the database answers.
 */

import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { AuditFilters, ReadAuditLogArgs } from './audit.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { TENANT_ID_COLUMN_SQL } from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  runAsRole,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { readAuditLog } from './read-audit-log.util.ts';
import { toAuditFunctionSql } from './to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from './to-audit-log-table-sql.util.ts';
import { toAuditTriggerSql } from './to-audit-trigger-sql.util.ts';

const OWNER = `reader_owner_${SUFFIX}`;
const APP = `reader_app_${SUFFIX}`;
const SCHEMA = 'shop';

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const OTHER_TENANT = '0198c0de-0000-7000-8000-00000000000b';
const ADA = '0198c0de-0000-7000-8000-000000000001';
const BOB = '0198c0de-0000-7000-8000-000000000002';
const NO_ENTRY = '0198c0de-0000-7000-8000-0000000000ff';

const migration = () => `CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.orders (${TENANT_ID_COLUMN_SQL}, id integer PRIMARY KEY, note text, pin text);
CREATE TABLE ${SCHEMA}.lines (${TENANT_ID_COLUMN_SQL}, id bigint PRIMARY KEY, order_id integer, amount numeric);
${toRowSecuritySql({ schema: SCHEMA, table: 'orders' })}
${toRowSecuritySql({ schema: SCHEMA, table: 'lines' })}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: ['orders', 'lines'] })}
SET ROLE ${OWNER};
${toAuditLogTableSql({ role: APP, schema: SCHEMA })}
${toAuditFunctionSql({ schema: SCHEMA })}
${toAuditTriggerSql({ key: ['id'], redact: ['pin'], schema: SCHEMA, table: 'orders' })}
${toAuditTriggerSql({ key: ['id'], schema: SCHEMA, table: 'lines' })}
RESET ROLE;`;

type InShopArgs<TResult> = {
  readonly actor?: string;
  readonly role?: string;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenant?: string;
};

const inShop = <TResult>({
  actor = '',
  role = APP,
  run,
  tenant = TENANT,
}: InShopArgs<TResult>) =>
  runAsRole({
    role,
    run,
    settings: {
      'app.actor_id': actor,
      'app.actor_kind': 'user',
      'app.tenant_id': tenant,
    },
  });

type WriteArgs = Omit<InShopArgs<unknown>, 'run'> & {
  readonly statements: readonly string[];
};

const write = async ({ statements, ...scope }: WriteArgs) => {
  await inShop({
    ...scope,
    run: (tx) =>
      tx.query(`SET LOCAL search_path = ${SCHEMA}; ${statements.join('; ')}`),
  });
};

type ReadArgs = Omit<InShopArgs<unknown>, 'run'> &
  Omit<ReadAuditLogArgs, 'schema' | 'tx'>;

const read = ({ role, tenant, ...args }: ReadArgs = {}) =>
  inShop({
    role,
    run: (tx) => readAuditLog({ ...args, schema: SCHEMA, tx }),
    tenant,
  });

const summarize = async (filters: AuditFilters) => {
  const { entries } = await read({ filters });

  return entries.map(
    ({ action, rowKey, table }) => `${action} ${table} ${String(rowKey.id)}`,
  );
};

const readAllPages = async (limit: number) => {
  const pages = [];
  let before: string | undefined;

  do {
    const page = await read({ before, limit });

    pages.push(page.entries);
    before = page.nextCursor;
  } while (before !== undefined);

  return pages;
};

requireDatabaseUnderCi('change-log reader');

describe.runIf(DATABASE_URL)('readAuditLog in Postgres', () => {
  useScratchDatabase({
    migration,
    name: `server_audit_2198_${SUFFIX}`,
    owner: OWNER,
    roles: [APP],
  });

  beforeEach(async () => {
    await getPool().query(
      `TRUNCATE ${SCHEMA}.audit_log, ${SCHEMA}.orders, ${SCHEMA}.lines`,
    );
  });

  describe('the entries', () => {
    it('gives the three actions one shape, newest first', async () => {
      await write({
        actor: ADA,
        statements: [`INSERT INTO orders (id, note) VALUES (1, 'a')`],
      });
      await write({
        statements: [`UPDATE orders SET note = NULL, pin = '9' WHERE id = 1`],
      });
      await write({ actor: BOB, statements: ['DELETE FROM orders'] });

      const { entries, nextCursor } = await read({
        redact: { orders: ['pin'] },
      });

      expect(nextCursor).toBeUndefined();
      expect(entries).toMatchObject([
        { action: 'delete', actorId: BOB, actorKind: 'user' },
        { action: 'update', actorId: null, actorKind: 'system' },
        { action: 'insert', actorId: ADA, actorKind: 'user' },
      ]);
      expect(entries[0]?.changes).toContainEqual({
        after: undefined,
        before: null,
        column: 'note',
        isRedacted: false,
      });
      expect(entries[1]?.changes).toEqual([
        {
          after: undefined,
          before: undefined,
          column: 'pin',
          isRedacted: true,
        },
        { after: null, before: 'a', column: 'note', isRedacted: false },
      ]);
      expect(entries[2]).toMatchObject({
        at: expect.any(Date),
        rowKey: { id: 1 },
        table: 'orders',
        transactionId: expect.stringMatching(/^\d+$/),
      });
      expect(entries[2]?.changes).toContainEqual({
        after: undefined,
        before: undefined,
        column: 'pin',
        isRedacted: true,
      });
    });

    it('keeps every digit of a number JavaScript would round', async () => {
      await write({
        statements: [
          'INSERT INTO lines (id, amount) VALUES (9007199254740993, 12.50)',
        ],
      });

      const { entries } = await read();

      expect(entries[0]?.rowKey).toEqual({ id: '9007199254740993' });
      expect(entries[0]?.changes).toContainEqual(
        expect.objectContaining({ after: 12.5, column: 'amount' }),
      );
    });
  });

  describe('paging', () => {
    it.each([1, 2, 3, 7])(
      'answers every entry once in pages of %i, transactions kept together',
      async (limit) => {
        await write({
          statements: [
            'INSERT INTO orders (id) SELECT generate_series(1, 3)',
            'INSERT INTO lines (id) SELECT generate_series(1, 2)',
          ],
        });
        await write({ statements: [`UPDATE orders SET note = 'x'`] });
        await getPool().query(`UPDATE ${SCHEMA}.audit_log SET at = now()`);

        const pages = await readAllPages(limit);
        const entries = pages.flat();
        const transactions = entries.map(({ transactionId }) => transactionId);

        expect(pages.every((page) => page.length <= limit)).toBe(true);
        expect(new Set(entries.map(({ id }) => id)).size).toBe(8);
        expect(entries).toHaveLength(8);
        expect(transactions).toEqual([
          ...Array.from({ length: 3 }, () => transactions.at(0)),
          ...Array.from({ length: 5 }, () => transactions.at(-1)),
        ]);
      },
    );

    it('tells apart times that differ by a microsecond', async () => {
      await write({
        statements: ['INSERT INTO orders (id) SELECT generate_series(1, 4)'],
      });
      await getPool().query(
        `UPDATE ${SCHEMA}.audit_log
         SET at = '2031-01-01T00:00:00.000001Z'::timestamptz + (row_key ->> 'id')::integer * interval '1 microsecond'`,
      );

      const pages = await readAllPages(1);

      expect(pages.flat().map(({ rowKey }) => rowKey.id)).toEqual([4, 3, 2, 1]);
    });

    it('reads 50 by default and a named transaction whole', async () => {
      await write({
        statements: ['INSERT INTO orders (id) SELECT generate_series(1, 60)'],
      });

      const page = await read();
      const transactionId = page.entries[0]?.transactionId;
      const whole = await read({ filters: { transactionId } });

      expect(page.entries).toHaveLength(50);
      expect(page.nextCursor).toEqual(expect.any(String));
      expect(whole.entries).toHaveLength(60);
      expect(whole.nextCursor).toBeUndefined();
    });
  });

  describe('the tenant', () => {
    beforeEach(async () => {
      await write({ statements: ['INSERT INTO orders (id) VALUES (1)'] });
      await write({
        statements: ['INSERT INTO orders (id) VALUES (2)'],
        tenant: OTHER_TENANT,
      });
    });

    it.each([
      { name: 'the app role', role: APP },
      { name: 'a role that bypasses row-level security', role: OWNER },
    ])('answers only its own entries to $name', async ({ role }) => {
      const own = await read({ role });
      const other = await read({ role, tenant: OTHER_TENANT });
      const none = await read({ role, tenant: '' });

      expect(own.entries.map(({ rowKey }) => rowKey.id)).toEqual([1]);
      expect(other.entries.map(({ rowKey }) => rowKey.id)).toEqual([2]);
      expect(none.entries).toEqual([]);
    });

    it('does not find a parent through the entries of another tenant', async () => {
      await write({
        statements: ['INSERT INTO lines (id, order_id) VALUES (5, 9)'],
        tenant: OTHER_TENANT,
      });
      await write({ statements: ['INSERT INTO lines (id) VALUES (6)'] });
      await getPool().query(
        `UPDATE ${SCHEMA}.audit_log SET row_key = '{"id": 5}' WHERE table_name = 'lines'`,
      );

      const { entries } = await read({
        filters: {
          targets: [
            { parent: { column: 'order_id', value: 9 }, table: 'lines' },
          ],
        },
        role: OWNER,
      });

      expect(entries).toEqual([]);
    });
  });

  describe('the filters', () => {
    beforeEach(async () => {
      await write({
        actor: ADA,
        statements: [
          'INSERT INTO orders (id) VALUES (1), (2)',
          'INSERT INTO lines (id, order_id) VALUES (1, 1), (2, 2), (3, 2)',
        ],
      });
      await write({
        actor: BOB,
        statements: [
          'UPDATE lines SET amount = 5 WHERE id = 1',
          'UPDATE lines SET order_id = 1 WHERE id = 3',
        ],
      });
      await write({ statements: ['DELETE FROM lines WHERE id = 1'] });
    });

    it.each<{
      readonly expected: readonly string[];
      readonly filters: AuditFilters;
      readonly name: string;
    }>([
      {
        expected: ['update lines 3', 'update lines 1'],
        filters: { actorId: BOB },
        name: 'a person',
      },
      {
        expected: ['delete lines 1'],
        filters: { actorKinds: ['system', 'script'] },
        name: 'a kind of actor',
      },
      {
        expected: ['delete lines 1', 'update lines 3', 'update lines 1'],
        filters: { actions: ['update', 'delete'] },
        name: 'actions',
      },
      {
        expected: ['insert orders 2', 'insert orders 1'],
        filters: { tables: ['orders'] },
        name: 'a table',
      },
      { expected: [], filters: { tables: [] }, name: 'an empty list' },
      { expected: [], filters: { targets: [] }, name: 'no target' },
      {
        expected: [],
        filters: { entryId: NO_ENTRY },
        name: 'an unknown entry',
      },
      {
        expected: ['delete lines 1', 'update lines 1', 'insert lines 1'],
        filters: { targets: [{ rowKey: { id: '1' }, table: 'lines' }] },
        name: 'a row, its key given as text',
      },
      {
        expected: ['insert orders 2', 'insert orders 1'],
        filters: { targets: [{ table: 'orders' }] },
        name: 'a target with only a table',
      },
      {
        expected: [
          'delete lines 1',
          'update lines 3',
          'update lines 1',
          'insert lines 3',
          'insert lines 1',
          'insert orders 1',
        ],
        filters: {
          targets: [
            { rowKey: { id: 1 }, table: 'orders' },
            { parent: { column: 'order_id', value: 1 }, table: 'lines' },
          ],
        },
        name: 'a row and its child rows, moved and deleted ones too',
      },
      {
        expected: ['update lines 3', 'insert lines 3', 'insert lines 2'],
        filters: {
          targets: [
            { parent: { column: 'order_id', value: '2' }, table: 'lines' },
          ],
        },
        name: 'a parent a child has since left',
      },
      {
        expected: ['update lines 1'],
        filters: {
          actions: ['update'],
          targets: [{ rowKey: { id: 1 }, table: 'lines' }],
        },
        name: 'two filters at once',
      },
    ])('narrows to $name', async ({ expected, filters }) => {
      await expect(summarize(filters)).resolves.toEqual(expected);
    });

    it('takes the start of a period and leaves out its end', async () => {
      const start = new Date('2031-01-01T00:00:00Z');
      const end = new Date('2031-01-02T00:00:00Z');

      await getPool().query(
        `UPDATE ${SCHEMA}.audit_log SET at = CASE action WHEN 'insert' THEN $1::timestamptz ELSE $2 END`,
        [start, end],
      );

      await expect(summarize({ from: start, to: end })).resolves.toHaveLength(
        5,
      );
      await expect(summarize({ from: end })).resolves.toHaveLength(3);
      await expect(summarize({ to: start })).resolves.toEqual([]);
    });

    it('answers one entry by its id', async () => {
      const { entries } = await read({ limit: 1 });

      await expect(
        read({ filters: { entryId: entries[0]?.id } }),
      ).resolves.toEqual({ entries, nextCursor: undefined });
    });
  });
});
