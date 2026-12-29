/**
 * The reader of saves against a real Postgres 18 or later: where a page ends, what names a
 * save and what a filter hides are claims about what the database answers.
 */

import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type {
  AuditSaveFilters,
  AuditVerbRule,
  ReadAuditSavesArgs,
} from './audit.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { createAuditShop, SCHEMA } from '../testing/auditShop.service.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { readAuditSaves } from './read-audit-saves.util.ts';

const OTHER_TENANT = '0198c0de-0000-7000-8000-00000000000b';
const ADA = '0198c0de-0000-7000-8000-000000000001';
const BOB = '0198c0de-0000-7000-8000-000000000002';

const VERBS = [
  {
    action: 'update',
    column: 'note',
    table: 'orders',
    value: 'paid',
    verb: 'pay',
  },
  { column: 'note', isSet: false, table: 'orders', verb: 'clear' },
  { column: 'note', isSet: true, table: 'orders', verb: 'annotate' },
  { column: 'pin', isSet: true, table: 'orders', verb: 'lock' },
  { column: 'pin', isSet: false, table: 'orders', verb: 'unlock' },
  { action: 'update', column: 'pin', table: 'orders', verb: 'change-pin' },
  { table: 'lines', verb: 'edit' },
] as const satisfies readonly AuditVerbRule[];

const { APP, inShop, migration, OWNER, write } = createAuditShop({
  prefix: 'saves',
});

type ReadArgs = Omit<ReadAuditSavesArgs<string>, 'schema' | 'tx'> & {
  readonly role?: string;
  readonly tenant?: string;
};

const read = ({ role, tenant, ...args }: ReadArgs = {}) =>
  inShop({
    role,
    run: (tx) => readAuditSaves({ ...args, schema: SCHEMA, tx }),
    tenant,
  });

const summarize = async (args: ReadArgs) => {
  const { saves } = await read(args);

  return saves.map(({ entries, verb }) => [
    verb,
    ...entries.map(
      ({ action, rowKey, table }) => `${action} ${table} ${String(rowKey.id)}`,
    ),
  ]);
};

const readAllPages = async (args: ReadArgs) => {
  const pages = [];
  let before: string | undefined;

  do {
    const page = await read({ ...args, before });

    pages.push(page.saves);
    before = page.nextCursor;
  } while (before !== undefined);

  return pages;
};

const setEveryTime = (sql: string) =>
  getPool().query(`UPDATE ${SCHEMA}.audit_log SET at = ${sql}`);

requireDatabaseUnderCi('reader of saves');

describe.runIf(DATABASE_URL)('readAuditSaves in Postgres', () => {
  useScratchDatabase({
    migration,
    name: `server_audit_2220_${SUFFIX}`,
    owner: OWNER,
    roles: [APP],
  });

  beforeEach(async () => {
    await getPool().query(
      `TRUNCATE ${SCHEMA}.audit_log, ${SCHEMA}.orders, ${SCHEMA}.lines`,
    );
  });

  describe('paging', () => {
    it.each([1, 2, 3, 5])(
      'never splits a save in pages of %i, also when all share a time',
      async (limit) => {
        for (const id of [1, 2, 3, 4, 5]) {
          await write({
            statements: [
              `INSERT INTO orders (id) VALUES (${id})`,
              `INSERT INTO lines (id, order_id) VALUES (${id}, ${id}), (${id * 10}, ${id})`,
            ],
          });
        }
        await setEveryTime('now()');

        const pages = await readAllPages({ limit });
        const saves = pages.flat();

        expect(pages.map((page) => page.length)).toEqual(
          Array.from({ length: Math.ceil(5 / limit) }, (_unused, index) =>
            Math.min(limit, 5 - index * limit),
          ),
        );
        expect(saves.map(({ entries }) => entries.length)).toEqual([
          3, 3, 3, 3, 3,
        ]);
        expect(
          new Set(saves.flatMap(({ entries }) => entries.map(({ id }) => id)))
            .size,
        ).toBe(15);
      },
    );

    it('tells apart saves a microsecond apart, and continues after any of them', async () => {
      for (const id of [1, 2, 3]) {
        await write({ statements: [`INSERT INTO orders (id) VALUES (${id})`] });
      }
      await setEveryTime(
        `'2031-01-01T00:00:00.000001Z'::timestamptz + (row_key ->> 'id')::integer * interval '1 microsecond'`,
      );

      const { nextCursor, saves } = await read();
      const after = await read({ before: saves[0]?.cursor });

      expect(nextCursor).toBeUndefined();
      expect(saves.map(({ entries }) => entries[0]?.rowKey.id)).toEqual([
        3, 2, 1,
      ]);
      expect(after.saves).toEqual(saves.slice(1));
    });

    it('keeps apart two saves with one transaction id and another time', async () => {
      await write({
        statements: ['INSERT INTO orders (id) VALUES (1), (2)'],
      });
      await getPool().query(
        `UPDATE ${SCHEMA}.audit_log SET at = at - interval '1 year' WHERE row_key ->> 'id' = '1'`,
      );

      const pages = await readAllPages({ limit: 1, withTotals: true });
      const saves = pages.flat();

      expect(saves.map(({ entries }) => entries[0]?.rowKey.id)).toEqual([2, 1]);
      expect(saves.map(({ total }) => total?.size)).toEqual([1, 1]);
      expect(
        new Set(saves.map(({ transactionId }) => transactionId)).size,
      ).toBe(1);
    });

    it('reads 50 saves by default', async () => {
      await write({
        statements: ['INSERT INTO orders (id) SELECT generate_series(1, 60)'],
      });
      await setEveryTime(
        `now() + (row_key ->> 'id')::integer * interval '1 second'`,
      );

      const page = await read();

      expect(page.saves).toHaveLength(50);
      expect(page.nextCursor).toBe(page.saves.at(-1)?.cursor);
    });
  });

  describe('oldest first', () => {
    beforeEach(async () => {
      for (const id of [1, 2, 3, 4, 5]) {
        await write({
          actor: id % 2 === 0 ? BOB : ADA,
          statements: [
            `INSERT INTO lines (id, order_id) VALUES (${id}, ${id}), (${id * 10}, ${id})`,
            `INSERT INTO orders (id, note) VALUES (${id}, 'x')`,
          ],
        });
      }
      await setEveryTime(
        `'2031-01-01T00:00:00Z'::timestamptz + (coalesce(changes ->> 'order_id', row_key ->> 'id')::integer / 3) * interval '1 day'`,
      );
    });

    it.each<{ readonly args: ReadArgs; readonly name: string }>([
      { args: {}, name: 'nothing else' },
      { args: { filters: { actorId: ADA } }, name: 'a person' },
      {
        args: {
          filters: { verb: 'annotate' },
          tableOrder: ['orders'],
          verbs: VERBS,
        },
        name: 'a verb',
      },
      {
        args: {
          filters: {
            targets: [2, 3, 4].map((value) => ({
              parent: { column: 'order_id', value },
              table: 'lines',
            })),
          },
          maxEntries: 1,
          withTotals: true,
        },
        name: 'targets, a cut and totals',
      },
    ])(
      'pages through the exact reverse of the default order with $name',
      async ({ args }) => {
        const { saves } = await read(args);

        expect(saves.length).toBeGreaterThan(2);

        for (const limit of [1, 2, 5]) {
          const pages = await readAllPages({ ...args, limit, order: 'oldest' });

          expect(pages).toHaveLength(Math.ceil(saves.length / limit));
          expect(pages.flat()).toEqual(saves.toReversed());
        }
      },
    );

    it('continues after any save, whichever order it was read in', async () => {
      const { saves } = await read({ order: 'newest' });

      await expect(
        read({ before: saves[2]?.cursor, order: 'oldest' }),
      ).resolves.toEqual({
        nextCursor: undefined,
        saves: saves.slice(0, 2).toReversed(),
      });
    });
  });

  describe('a save', () => {
    beforeEach(async () => {
      await write({
        actor: ADA,
        statements: ['INSERT INTO orders (id) VALUES (1), (2)'],
      });
      await write({
        actor: BOB,
        statements: [
          'INSERT INTO lines (id, order_id) VALUES (1, 1)',
          `UPDATE orders SET note = 'late' WHERE id = 1`,
          `INSERT INTO orders (id) VALUES (3)`,
        ],
      });
    });

    it('says who and when, with its entries in their usual shape', async () => {
      const { saves } = await read({ limit: 1 });

      expect(saves[0]).toMatchObject({
        actorId: BOB,
        actorKind: 'user',
        at: expect.any(Date),
        isCut: false,
        total: undefined,
        transactionId: expect.stringMatching(/^\d+$/),
      });
      expect(saves[0]?.entries).toContainEqual(
        expect.objectContaining({
          action: 'update',
          changes: [
            { after: 'late', before: null, column: 'note', isRedacted: false },
          ],
          table: 'orders',
        }),
      );
    });

    it('is named after the first table of the order, new and gone rows first', async () => {
      await expect(
        summarize({ limit: 1, tableOrder: ['orders', 'lines'] }),
      ).resolves.toEqual([
        ['insert', 'insert orders 3', 'update orders 1', 'insert lines 1'],
      ]);
      await expect(
        summarize({ limit: 1, tableOrder: ['lines'], verbs: VERBS }),
      ).resolves.toEqual([
        ['edit', 'insert lines 1', 'insert orders 3', 'update orders 1'],
      ]);
    });

    it('is cut after maxEntries, and says so', async () => {
      const cut = await read({ limit: 1, maxEntries: 2 });
      const whole = await read({ limit: 1, maxEntries: 3 });

      expect(cut.saves[0]).toMatchObject({ isCut: true });
      expect(cut.saves[0]?.entries).toHaveLength(2);
      expect(whole.saves[0]).toMatchObject({ isCut: false });
    });
  });

  describe('what a filter hides', () => {
    beforeEach(async () => {
      await write({
        actor: ADA,
        statements: [
          'INSERT INTO orders (id) VALUES (1)',
          'INSERT INTO lines (id, order_id) VALUES (1, 1), (2, 1)',
        ],
      });
      await write({ statements: ['INSERT INTO orders (id) VALUES (2)'] });
      await write({ statements: ['UPDATE lines SET amount = 5 WHERE id = 1'] });
    });

    it('names, cuts and places a save by the visible tables only', async () => {
      const args = {
        filters: { tables: ['lines'] },
        maxEntries: 2,
        tableOrder: ['orders', 'lines'],
        verbs: VERBS,
      };

      await expect(summarize(args)).resolves.toEqual([
        ['edit', 'update lines 1'],
        ['edit', 'insert lines 1', 'insert lines 2'],
      ]);

      const pages = await readAllPages({ ...args, limit: 1 });

      expect(pages).toHaveLength(2);
      expect(pages.flat().map(({ isCut }) => isCut)).toEqual([false, false]);
      expect(pages.flat().map(({ total }) => total)).toEqual([
        undefined,
        undefined,
      ]);
    });

    it('counts the whole save only when asked', async () => {
      const { saves } = await read({
        filters: { targets: [{ rowKey: { id: 2 }, table: 'lines' }] },
        withTotals: true,
      });

      expect(saves).toHaveLength(1);
      expect(saves[0]?.entries).toHaveLength(1);
      expect(saves[0]).toMatchObject({
        isCut: false,
        total: { size: 3, tables: ['lines', 'orders'] },
      });
    });

    it('answers an entry once when several targets match it', async () => {
      await expect(
        summarize({
          filters: {
            targets: [
              { parent: { column: 'order_id', value: 1 }, table: 'lines' },
              { rowKey: { id: 1 }, table: 'lines' },
            ],
          },
        }),
      ).resolves.toEqual([
        ['update', 'update lines 1'],
        ['insert', 'insert lines 1', 'insert lines 2'],
      ]);
    });

    it('finds rows older than the log by their key', async () => {
      await getPool().query(
        `DELETE FROM ${SCHEMA}.audit_log WHERE table_name = 'lines' AND action = 'insert'`,
      );
      const parent = {
        parent: { column: 'order_id', value: 1 },
        table: 'lines',
      };

      await expect(
        summarize({ filters: { targets: [parent] } }),
      ).resolves.toEqual([]);
      await expect(
        summarize({
          filters: {
            targets: [parent, { rowKey: { id: 1 }, table: 'lines' }],
          },
        }),
      ).resolves.toEqual([['update', 'update lines 1']]);
    });

    it.each<{
      readonly expected: number;
      readonly filters: AuditSaveFilters<string>;
      readonly name: string;
    }>([
      { expected: 1, filters: { actorId: ADA }, name: 'a person' },
      { expected: 2, filters: { actorKinds: ['system'] }, name: 'a kind' },
      { expected: 1, filters: { actions: ['update'] }, name: 'an action' },
      { expected: 0, filters: { tables: [] }, name: 'no table' },
      { expected: 0, filters: { targets: [] }, name: 'no target' },
      { expected: 0, filters: { to: new Date(0) }, name: 'a time' },
    ])('narrows to $name', async ({ expected, filters }) => {
      const { saves } = await read({ filters });

      expect(saves).toHaveLength(expected);
    });

    it.each([
      { name: 'the app role', role: APP },
      { name: 'a role that bypasses row-level security', role: OWNER },
    ])(
      'answers and counts only the tenant of the transaction to $name',
      async ({ role }) => {
        await write({
          statements: ['INSERT INTO orders (id) VALUES (9)'],
          tenant: OTHER_TENANT,
        });
        await getPool().query(
          `UPDATE ${SCHEMA}.audit_log SET at = now(), transaction_id = '7'`,
        );

        const other = await read({
          role,
          tenant: OTHER_TENANT,
          withTotals: true,
        });
        const none = await read({ role, tenant: '' });

        expect(other.saves).toHaveLength(1);
        expect(other.saves[0]?.entries[0]?.rowKey).toEqual({ id: 9 });
        expect(other.saves[0]?.total).toEqual({ size: 1, tables: ['orders'] });
        expect(none.saves).toEqual([]);
      },
    );
  });

  describe('columns', () => {
    it('leaves out an update of other columns, and nothing else', async () => {
      await write({
        statements: [
          'INSERT INTO orders (id) VALUES (1)',
          'INSERT INTO lines (id) VALUES (1)',
        ],
      });
      await write({ statements: [`UPDATE orders SET note = 'x'`] });
      await write({ statements: [`UPDATE orders SET pin = '9'`] });
      await write({ statements: ['UPDATE lines SET amount = 1'] });
      await write({ statements: ['DELETE FROM orders'] });

      await expect(
        summarize({ filters: { columns: { orders: ['pin'] } } }),
      ).resolves.toEqual([
        ['delete', 'delete orders 1'],
        ['update', 'update lines 1'],
        ['update', 'update orders 1'],
        ['insert', 'insert orders 1', 'insert lines 1'],
      ]);
      await expect(
        summarize({
          filters: { columns: { orders: [] }, tables: ['orders'] },
        }),
      ).resolves.toHaveLength(2);
    });
  });

  describe('verbs', () => {
    it.each([
      { statement: `UPDATE orders SET note = 'paid'`, verb: 'pay' },
      { statement: `UPDATE orders SET note = 'x'`, verb: 'annotate' },
      { statement: 'UPDATE orders SET note = NULL', verb: 'clear' },
      { statement: `UPDATE orders SET pin = '9'`, verb: 'change-pin' },
      { statement: 'UPDATE orders SET id = 2', verb: 'update' },
      { statement: 'DELETE FROM orders', verb: 'delete' },
      {
        statement: `INSERT INTO orders (id, note) VALUES (2, 'paid')`,
        verb: 'annotate',
      },
      { statement: 'INSERT INTO orders (id) VALUES (2)', verb: 'clear' },
      { statement: 'INSERT INTO lines (id) VALUES (1)', verb: 'edit' },
    ])('calls "$statement" $verb', async ({ statement, verb }) => {
      await write({
        statements: [`INSERT INTO orders (id, note) VALUES (1, 'old')`],
      });
      await write({ statements: [statement] });

      const { saves } = await read({ limit: 1, verbs: VERBS });
      const found = await read({ filters: { verb }, limit: 1, verbs: VERBS });
      const others = await read({
        filters: { verb: 'no such verb' },
        verbs: VERBS,
      });

      expect(saves[0]?.verb).toBe(verb);
      expect(found.saves).toEqual(saves);
      expect(others.saves).toEqual([]);
    });

    it('reads neither set nor empty in a column named as redacted', async () => {
      await write({
        statements: [`INSERT INTO orders (id, pin) VALUES (1, '9')`],
      });
      const pinRules = VERBS.filter(({ verb }) => verb.endsWith('lock'));

      await expect(summarize({ verbs: pinRules })).resolves.toEqual([
        ['unlock', 'insert orders 1'],
      ]);
      await expect(
        summarize({ redact: { orders: ['pin'] }, verbs: pinRules }),
      ).resolves.toEqual([['insert', 'insert orders 1']]);
    });

    it('names a save by its first entry, not by any that fits', async () => {
      await write({
        statements: [
          'INSERT INTO lines (id) VALUES (1)',
          `INSERT INTO orders (id, note) VALUES (1, 'x')`,
        ],
      });
      const args = { tableOrder: ['orders', 'lines'], verbs: VERBS };

      await expect(
        read({ ...args, filters: { verb: 'edit' } }),
      ).resolves.toMatchObject({ saves: [] });
      await expect(
        read({ ...args, filters: { verb: 'annotate' } }),
      ).resolves.toMatchObject({ saves: [{ verb: 'annotate' }] });
    });
  });
});
