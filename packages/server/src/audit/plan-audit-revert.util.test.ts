import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { planAuditRevert } from './plan-audit-revert.util.ts';

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

type Database = {
  readonly columns?: readonly (readonly [string, string, boolean?])[];
  readonly current?: Readonly<Record<string, string>>;
  readonly later?: readonly {
    readonly action: string;
    readonly columns: readonly string[];
    readonly last_id: string;
  }[];
  readonly log?: readonly LogRow[];
};

type LogRow = {
  readonly action?: string;
  readonly changes: string;
  readonly id?: string;
  readonly table?: string;
};

const COLUMNS = [
  ['items', 'id'],
  ['items', 'name'],
  ['items', 'length', true],
  ['prices', 'id'],
  ['prices', 'tenant_id'],
] as const;

const answer = ({
  columns = COLUMNS,
  current = {},
  later = [],
  log = [],
}: Database) =>
  query.mockImplementation((text: string) => {
    if (text.includes('pg_attribute')) {
      return {
        rows: columns.map(([table, column, isGenerated = false]) => ({
          column_name: column,
          is_generated: isGenerated,
          table_name: table,
        })),
      };
    }

    if (text.includes('FOR UPDATE')) {
      const values = Object.entries(current).find(([table]) =>
        text.includes(`"app"."${table}"`),
      )?.[1];

      return { rows: values === undefined ? [] : [{ values }] };
    }

    if (text.includes('last_id')) {
      return { rows: later };
    }

    return {
      rows: log.map(
        ({ action = 'update', changes, id = 'e1', table = 'items' }) => ({
          action,
          actor_id: null,
          actor_kind: 'user',
          at: new Date(0),
          changes,
          cursor_at: '',
          id,
          row_key: '{"id": 1}',
          table_name: table,
          transaction_id: '7',
        }),
      ),
    };
  });

const plan = (args = {}) =>
  planAuditRevert({
    schema: 'app',
    tables: { items: {} },
    transactionId: '7',
    tx,
    ...args,
  });

const callWith = (part: string) =>
  query.mock.calls.find(([text]) => String(text).includes(part)) ?? [];

beforeEach(() => {
  query.mockReset();
});

describe('planAuditRevert', () => {
  it('plans one update from the entries, the row and what came later', async () => {
    answer({
      current: { items: '{"id": 1, "name": "c", "length": 1}' },
      later: [
        { action: 'update', columns: ['name'], last_id: 'e1' },
        { action: 'update', columns: ['name'], last_id: 'other' },
      ],
      log: [
        {
          changes:
            '{"name": ["b", "c"], "length": [2, 1], "created_at": [1, 2], "created_by": [1, 2], "updated_at": [1, 2], "updated_by": [1, 2]}',
        },
        { changes: '{"name": ["a", "b"]}', id: 'e0' },
      ],
    });

    await expect(plan()).resolves.toEqual({
      ok: true,
      skippedTables: [],
      steps: [
        {
          action: 'update',
          current: { name: 'c' },
          hasChangedSince: true,
          rowKey: { id: 1 },
          table: 'items',
          target: { name: 'a' },
        },
      ],
    });
    expect(callWith('ORDER BY entry.at')[1]).toEqual([
      ...Array.from({ length: 6 }, () => undefined),
      '7',
      ...Array.from({ length: 5 }, () => undefined),
    ]);
    expect(callWith('pg_attribute')[1]).toEqual(['app', ['items']]);
    expect(callWith('FOR UPDATE')).toEqual([
      `SELECT to_jsonb(item)::text AS values
FROM "app"."items" AS item, jsonb_populate_record(NULL::"app"."items", $1::jsonb) AS wanted
WHERE item."id" = wanted."id"
FOR UPDATE OF item`,
      ['{"id":1}'],
    ]);
    expect(callWith('last_id')[0]).toContain('"app"."audit_log"');
    expect(callWith('last_id')[1]).toEqual([
      '[{"last_id":"e1","row_key":{"id":1},"table_name":"items"}]',
      ['items'],
    ]);
  });

  it('ignores a later entry of another row', async () => {
    answer({
      current: { items: '{"name": "b"}' },
      later: [{ action: 'update', columns: ['name'], last_id: 'other' }],
      log: [{ changes: '{"name": ["a", "b"]}' }],
    });

    await expect(plan()).resolves.toMatchObject({
      steps: [{ hasChangedSince: false }],
    });
  });

  it('undoes the last entry first, and reads a tenant table inside the tenant', async () => {
    answer({
      current: { items: '{"id": 1}', prices: '{"id": 1}' },
      log: [
        { action: 'insert', changes: '{"id": 1}', id: 'e2', table: 'prices' },
        { action: 'insert', changes: '{"id": 1}' },
      ],
    });

    await expect(
      plan({ tables: { items: {}, prices: {} } }),
    ).resolves.toMatchObject({
      steps: [
        { action: 'delete', table: 'prices' },
        { action: 'delete', table: 'items' },
      ],
    });
    expect(callWith('FOR UPDATE')[0]).toContain(
      `WHERE item."id" = wanted."id" AND item.tenant_id = NULLIF(`,
    );
  });

  it('reads one entry by its id', async () => {
    answer({});

    await expect(
      plan({ entryId: 'e1', transactionId: undefined }),
    ).resolves.toEqual({ ok: false, refusal: { reason: 'not-found' } });
    expect(query.mock.calls[0]?.[1]?.[0]).toBe('e1');
  });

  it.each<{
    readonly args: object;
    readonly name: string;
    readonly refusal: object;
  }>([
    {
      args: { tables: {} },
      name: 'a table not on the list',
      refusal: { reason: 'table-not-allowed', tables: ['items'] },
    },
    {
      args: { tables: { items: { redact: ['name'] } } },
      name: 'a redacted column',
      refusal: {
        columns: ['name'],
        reason: 'redacted',
        rowKey: { id: 1 },
        table: 'items',
      },
    },
    {
      args: { skipTables: ['items'] },
      name: 'only skipped tables',
      refusal: { reason: 'nothing-to-revert' },
    },
    {
      args: { tables: { items: { ignore: ['name'] } } },
      name: 'only ignored columns',
      refusal: { reason: 'nothing-to-revert' },
    },
  ])('refuses $name', async ({ args, refusal }) => {
    answer({
      current: { items: '{"id": 1, "name": "b"}' },
      log: [{ changes: '{"name": ["a", "b"]}' }],
    });

    await expect(plan(args)).resolves.toEqual({ ok: false, refusal });
  });

  it.each([
    {
      columns: [['items', 'id']] as const,
      missing: ['name'],
    },
    {
      columns: [['items', 'name']] as const,
      missing: ['id'],
    },
  ])('refuses when $missing no longer exists', async ({ columns, missing }) => {
    answer({ columns, log: [{ changes: '{"name": ["a", "b"]}' }] });

    await expect(plan()).resolves.toEqual({
      ok: false,
      refusal: {
        columns: missing,
        reason: 'column-missing',
        rowKey: { id: 1 },
        table: 'items',
      },
    });
  });

  it('does not take a member every object has for a table on the list', async () => {
    answer({
      log: [{ changes: '{"name": ["a", "b"]}', table: 'constructor' }],
    });

    await expect(plan()).resolves.toEqual({
      ok: false,
      refusal: { reason: 'table-not-allowed', tables: ['constructor'] },
    });
  });

  it('deletes an added row whatever it redacts', async () => {
    answer({
      current: { items: '{"id": 1}' },
      log: [{ action: 'insert', changes: '{"id": 1, "name": null}' }],
    });

    await expect(
      plan({ tables: { items: { redact: ['name'] } } }),
    ).resolves.toMatchObject({ steps: [{ action: 'delete' }] });
  });

  it('refuses the whole group for one row that is gone', async () => {
    answer({
      current: { items: '{"id": 1}' },
      log: [
        { action: 'insert', changes: '{"id": 1}' },
        { action: 'insert', changes: '{"id": 1}', id: 'e0', table: 'prices' },
      ],
    });

    await expect(plan({ tables: { items: {}, prices: {} } })).resolves.toEqual({
      ok: false,
      refusal: { reason: 'row-missing', rowKey: { id: 1 }, table: 'prices' },
    });
  });

  it('names the skipped tables that had an entry', async () => {
    answer({
      current: { items: '{"id": 1}' },
      log: [
        { action: 'insert', changes: '{"id": 1}' },
        { action: 'insert', changes: '{"id": 1}', id: 'e0', table: 'prices' },
      ],
    });

    await expect(
      plan({ skipTables: ['prices', 'hours'] }),
    ).resolves.toMatchObject({
      skippedTables: ['prices'],
      steps: [{ table: 'items' }],
    });
  });

  it.each([
    { transactionId: undefined },
    { entryId: 'e1', transactionId: '7' },
  ])('refuses to guess what to undo from %j', async (args) => {
    await expect(plan(args)).rejects.toThrow(
      new RangeError('Pass entryId or transactionId, and not both.'),
    );
    expect(query).not.toHaveBeenCalled();
  });
});
