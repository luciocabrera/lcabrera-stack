/**
 * The undo planner against a real Postgres 18 or later. Each plan is run through the
 * package's own write helpers, because "the values can go straight into them" and "the
 * order works" are claims only a database can refuse.
 */

import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type {
  AuditRevertPlan,
  AuditRevertStep,
  PlanAuditRevertArgs,
} from './audit.types.ts';

import { deleteRows } from '../db/delete-rows.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import { insertRow } from '../db/insert-row.util.ts';
import { updateRows } from '../db/update-rows.util.ts';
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
import { planAuditRevert } from './plan-audit-revert.util.ts';
import { readAuditLog } from './read-audit-log.util.ts';
import { toAuditFunctionSql } from './to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from './to-audit-log-table-sql.util.ts';
import { toAuditTriggerSql } from './to-audit-trigger-sql.util.ts';

const OWNER = `revert_owner_${SUFFIX}`;
const APP = `revert_app_${SUFFIX}`;
const SCHEMA = 'clinic';
const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const OTHER_TENANT = '0198c0de-0000-7000-8000-00000000000b';
const NO_ENTRY = '0198c0de-0000-7000-8000-0000000000ff';
const ITEM = '0198c0de-0000-7000-8000-000000000011';

const TABLES = ['items', 'prices', 'hours', 'secrets'];

const migration = () => `CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.items (
  ${TENANT_ID_COLUMN_SQL},
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text, tags text[], starts time, day date, seen timestamptz, owner uuid, stock bigint, price numeric,
  name_length integer GENERATED ALWAYS AS (length(name)) STORED,
  created_at timestamptz, updated_at timestamptz
);
CREATE TABLE ${SCHEMA}.prices (${TENANT_ID_COLUMN_SQL}, id integer PRIMARY KEY, item_id uuid NOT NULL REFERENCES ${SCHEMA}.items (id), amount numeric);
CREATE TABLE ${SCHEMA}.hours (${TENANT_ID_COLUMN_SQL}, weekday integer, opens time, closes time, PRIMARY KEY (tenant_id, weekday, opens));
CREATE TABLE ${SCHEMA}.secrets (${TENANT_ID_COLUMN_SQL}, id integer PRIMARY KEY, label text, pin text);
${TABLES.map((table) => toRowSecuritySql({ schema: SCHEMA, table })).join('\n')}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: TABLES })}
SET ROLE ${OWNER};
${toAuditLogTableSql({ role: APP, schema: SCHEMA })}
${toAuditFunctionSql({ schema: SCHEMA })}
${toAuditTriggerSql({ key: ['id'], schema: SCHEMA, table: 'items' })}
${toAuditTriggerSql({ key: ['id'], schema: SCHEMA, table: 'prices' })}
${toAuditTriggerSql({ key: ['weekday', 'opens'], schema: SCHEMA, table: 'hours' })}
${toAuditTriggerSql({ key: ['id'], redact: ['pin'], schema: SCHEMA, table: 'secrets' })}
RESET ROLE;`;

type InClinicArgs<TResult> = {
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenant?: string;
};

const inClinic = <TResult>({ run, tenant = TENANT }: InClinicArgs<TResult>) =>
  runAsRole({ role: APP, run, settings: { 'app.tenant_id': tenant } });

const latestTransaction = async (tenant?: string) => {
  const { entries } = await inClinic({
    run: (tx) => readAuditLog({ limit: 1, schema: SCHEMA, tx }),
    tenant,
  });

  return String(entries[0]?.transactionId);
};

const write = async (...statements: readonly string[]) => {
  await inClinic({
    run: (tx) =>
      tx.query(`SET LOCAL search_path = ${SCHEMA}; ${statements.join('; ')}`),
  });

  return latestTransaction();
};

type RunStepArgs = {
  readonly step: AuditRevertStep;
  readonly tx: TransactionClient;
};

const runStep = async ({ step, tx }: RunStepArgs) => {
  const from = { schema: SCHEMA, table: step.table };
  const filters = Object.entries(step.rowKey).map(([column, value]) => ({
    column,
    operator: 'eq' as const,
    value,
  }));

  if (step.action === 'insert') {
    return insertRow({ ...from, tx, values: step.target });
  }

  return step.action === 'delete'
    ? deleteRows({ ...from, filters, tx })
    : updateRows({ ...from, filters, tx, values: step.target });
};

type Choice = Partial<Pick<PlanAuditRevertArgs, 'tables'>> &
  Pick<PlanAuditRevertArgs, 'skipTables'> &
  ({ readonly entryId: string } | { readonly transactionId: string });

const ALLOWED = {
  hours: {},
  items: {},
  prices: {},
  secrets: { redact: ['pin'] },
};

const plan = ({ tenant, ...choice }: Choice & { readonly tenant?: string }) =>
  inClinic({
    run: (tx) =>
      planAuditRevert({ schema: SCHEMA, tables: ALLOWED, ...choice, tx }),
    tenant,
  });

const revert = (choice: Choice) =>
  inClinic({
    run: async (tx) => {
      const planned = await planAuditRevert({
        schema: SCHEMA,
        tables: ALLOWED,
        ...choice,
        tx,
      });

      const steps = planned.ok ? planned.steps : [];

      for (const step of steps) {
        const rows = await runStep({ step, tx });

        expect(rows).toHaveLength(1);
      }

      return planned;
    },
  });

const snapshot = async () => {
  const { rows } = await getPool().query<{ readonly values: unknown }>(
    `SELECT to_jsonb(item) - 'updated_at' - 'created_at' AS values FROM ${SCHEMA}.items AS item
     UNION ALL SELECT to_jsonb(price) FROM ${SCHEMA}.prices AS price
     UNION ALL SELECT to_jsonb(hour) FROM ${SCHEMA}.hours AS hour
     ORDER BY 1`,
  );

  return rows.map(({ values }) => values);
};

const toSteps = (planned: AuditRevertPlan) =>
  planned.ok
    ? planned.steps.map(({ action, table }) => `${action} ${table}`)
    : planned.refusal;

const INSERT_ITEM = `INSERT INTO items (id, name, tags, starts, day, seen, owner, stock, price)
  VALUES ('${ITEM}', 'Facial', '{"a b","c,d"}', '09:00', '2031-02-03', '2031-02-03T04:05:06.123456Z', '${ITEM}', 9007199254740993, 12.50)`;

requireDatabaseUnderCi('undo planner');

describe.runIf(DATABASE_URL)('planAuditRevert in Postgres', () => {
  useScratchDatabase({
    migration,
    name: `server_audit_2199_${SUFFIX}`,
    owner: OWNER,
    roles: [APP],
  });

  beforeEach(async () => {
    await getPool().query(
      `TRUNCATE ${['audit_log', ...TABLES].map((table) => `${SCHEMA}.${table}`).join(', ')}`,
    );
    await write(INSERT_ITEM);
  });

  describe('putting rows back', () => {
    it.each<{
      readonly name: string;
      readonly statements: readonly string[];
      readonly steps: readonly string[];
    }>([
      {
        name: 'every column type of an update',
        statements: [
          `UPDATE items SET name = NULL, tags = NULL, starts = '10:30', day = NULL, seen = now(), owner = NULL, stock = 1, price = 2`,
        ],
        steps: ['update items'],
      },
      {
        name: 'a delete',
        statements: ['DELETE FROM items'],
        steps: ['insert items'],
      },
      {
        name: 'an insert',
        statements: [`INSERT INTO items (name) VALUES ('Massage')`],
        steps: ['delete items'],
      },
      {
        name: 'rows that depend on each other',
        statements: [
          `INSERT INTO items (id, name) VALUES (uuidv7(), 'Peeling')`,
          `INSERT INTO prices (id, item_id) SELECT 7, id FROM items WHERE name = 'Peeling'`,
        ],
        steps: ['delete prices', 'delete items'],
      },
      {
        name: 'one row written several times',
        statements: [
          `UPDATE items SET name = 'b'`,
          `UPDATE items SET name = 'c', stock = 2`,
          'DELETE FROM items',
        ],
        steps: ['insert items'],
      },
      {
        name: 'a changed row and one that came and went',
        statements: [
          `INSERT INTO hours (weekday, opens) VALUES (3, '08:00')`,
          'DELETE FROM hours',
          `UPDATE items SET name = 'b'`,
        ],
        steps: ['update items'],
      },
    ])('puts back $name', async ({ statements, steps }) => {
      const before = await snapshot();
      const transactionId = await write(...statements);

      await expect(snapshot()).resolves.not.toEqual(before);
      expect(toSteps(await revert({ transactionId }))).toEqual(steps);
      await expect(snapshot()).resolves.toEqual(before);
    });

    it('puts back a list that was cleared and written again', async () => {
      await write(
        `INSERT INTO hours (weekday, opens, closes) VALUES (1, '09:00', '12:00'), (2, '09:00', '12:00'), (3, '09:00', '12:00')`,
      );
      const before = await snapshot();
      const transactionId = await write(
        'DELETE FROM hours',
        `INSERT INTO hours (weekday, opens, closes) VALUES (1, '09:00', '12:00'), (2, '09:00', '13:00'), (4, '09:00', '12:00')`,
      );
      const planned = await revert({ transactionId });

      expect(toSteps(planned)).toEqual([
        'delete hours',
        'update hours',
        'insert hours',
      ]);
      expect(planned).toMatchObject({
        steps: [
          { rowKey: { opens: '09:00:00', weekday: 4 } },
          { current: { closes: '13:00:00' }, target: { closes: '12:00:00' } },
          { target: { tenant_id: TENANT, weekday: 3 } },
        ],
      });
      await expect(snapshot()).resolves.toEqual(before);
    });

    it('finds a row whose key changed by the key it has now', async () => {
      await write(`INSERT INTO hours (weekday, opens) VALUES (1, '09:00')`);
      const before = await snapshot();
      const transactionId = await write(
        `UPDATE hours SET opens = '10:00'`,
        `UPDATE hours SET weekday = 2`,
      );

      await expect(revert({ transactionId })).resolves.toEqual({
        ok: true,
        skippedTables: [],
        steps: [
          {
            action: 'update',
            current: { opens: '10:00:00', weekday: 2 },
            hasChangedSince: false,
            rowKey: { opens: '10:00:00', weekday: 2 },
            table: 'hours',
            target: { opens: '09:00:00', weekday: 1 },
          },
        ],
      });
      await expect(snapshot()).resolves.toEqual(before);
    });

    it('logs the undo, and that can be undone too', async () => {
      const transactionId = await write(`UPDATE items SET name = 'b'`);
      const changed = await snapshot();

      await revert({ transactionId });
      await revert({ transactionId: await latestTransaction() });

      await expect(snapshot()).resolves.toEqual(changed);
    });

    it('undoes one entry of a transaction on its own', async () => {
      await write(`UPDATE items SET name = 'b'`, 'UPDATE items SET stock = 2');
      const { entries } = await inClinic({
        run: (tx) => readAuditLog({ limit: 1, schema: SCHEMA, tx }),
      });

      await expect(
        plan({ entryId: String(entries[0]?.id) }),
      ).resolves.toMatchObject({
        steps: [
          {
            current: { stock: 2 },
            hasChangedSince: false,
            target: { stock: '9007199254740993' },
          },
        ],
      });
    });
  });

  describe('what happened since', () => {
    it('counts a later change only when it touched a column that goes back', async () => {
      const transactionId = await write(`UPDATE items SET name = 'b'`);

      await write('UPDATE items SET stock = 2');
      await expect(plan({ transactionId })).resolves.toMatchObject({
        steps: [{ hasChangedSince: false }],
      });

      await write(`UPDATE items SET name = 'c'`);
      await expect(plan({ transactionId })).resolves.toMatchObject({
        steps: [{ current: { name: 'c' }, hasChangedSince: true }],
      });
    });

    it('counts any later change of a row that was added', async () => {
      const transactionId = await latestTransaction();

      await expect(plan({ transactionId })).resolves.toMatchObject({
        steps: [{ hasChangedSince: false }],
      });
      await write('UPDATE items SET stock = 2');
      await expect(plan({ transactionId })).resolves.toMatchObject({
        steps: [{ current: { stock: 2 }, hasChangedSince: true }],
      });
    });

    it('sees a later write of a transaction that began earlier', async () => {
      const transactionId = await write(`UPDATE items SET name = 'b'`);

      await write(`UPDATE items SET name = 'c'`);
      await getPool().query(
        `UPDATE ${SCHEMA}.audit_log SET at = at - interval '1 hour' WHERE transaction_id <> $1::text::xid8`,
        [transactionId],
      );

      await expect(plan({ transactionId })).resolves.toMatchObject({
        steps: [{ hasChangedSince: true }],
      });
    });
  });

  describe('refusing', () => {
    it('refuses a table that is not on the list, naming each one', async () => {
      const transactionId = await write(
        `UPDATE items SET name = 'b'`,
        `INSERT INTO prices (id, item_id) VALUES (7, '${ITEM}')`,
        `INSERT INTO hours (weekday, opens) VALUES (1, '09:00')`,
      );
      const planned = await plan({ tables: { items: {} }, transactionId });

      expect(planned).toEqual({
        ok: false,
        refusal: { reason: 'table-not-allowed', tables: ['hours', 'prices'] },
      });
      await expect(
        plan({
          skipTables: ['prices', 'hours', 'secrets'],
          tables: { items: {} },
          transactionId,
        }),
      ).resolves.toMatchObject({
        skippedTables: ['hours', 'prices'],
        steps: [{ table: 'items' }],
      });
      await expect(
        plan({ skipTables: ['prices', 'hours', 'items'], transactionId }),
      ).resolves.toEqual({
        ok: false,
        refusal: { reason: 'nothing-to-revert' },
      });
    });

    it('refuses a redacted value unless the app ignores the column', async () => {
      await write(`INSERT INTO secrets (id, label, pin) VALUES (1, 'a', '1')`);
      const inserted = await latestTransaction();
      const updated = await write(`UPDATE secrets SET label = 'b', pin = '2'`);
      const refusal = {
        columns: ['pin'],
        reason: 'redacted',
        rowKey: { id: 1 },
        table: 'secrets',
      };

      await expect(plan({ transactionId: updated })).resolves.toEqual({
        ok: false,
        refusal,
      });
      await expect(
        plan({
          tables: { secrets: { ignore: ['pin'], redact: ['pin'] } },
          transactionId: updated,
        }),
      ).resolves.toMatchObject({ steps: [{ target: { label: 'a' } }] });
      expect(toSteps(await plan({ transactionId: inserted }))).toEqual([
        'delete secrets',
      ]);

      const deleted = await write('DELETE FROM secrets');

      await expect(plan({ transactionId: deleted })).resolves.toEqual({
        ok: false,
        refusal,
      });
    });

    it('refuses a column that no longer exists', async () => {
      const transactionId = await write(`UPDATE items SET name = 'b'`);

      await getPool().query(
        `UPDATE ${SCHEMA}.audit_log SET changes = '{"gone": [1, 2], "name": ["Facial", "b"]}' WHERE transaction_id = $1::text::xid8`,
        [transactionId],
      );

      await expect(plan({ transactionId })).resolves.toEqual({
        ok: false,
        refusal: {
          columns: ['gone'],
          reason: 'column-missing',
          rowKey: { id: ITEM },
          table: 'items',
        },
      });
    });

    it('refuses a row that is gone, was added again, or is as it was', async () => {
      const updated = await write(`UPDATE items SET name = 'b'`);
      const deleted = await write('DELETE FROM items');
      const row = { rowKey: { id: ITEM }, table: 'items' };

      expect(toSteps(await plan({ transactionId: updated }))).toEqual({
        reason: 'row-missing',
        ...row,
      });

      await write(INSERT_ITEM);

      expect(toSteps(await plan({ transactionId: deleted }))).toEqual({
        reason: 'row-exists',
        ...row,
      });
      expect(toSteps(await plan({ transactionId: updated }))).toEqual({
        reason: 'nothing-to-revert',
      });
    });

    it('answers the same for an unknown entry and one of another tenant', async () => {
      const notFound = { ok: false, refusal: { reason: 'not-found' } };

      await expect(plan({ entryId: NO_ENTRY })).resolves.toEqual(notFound);
      await expect(
        plan({
          tenant: OTHER_TENANT,
          transactionId: await latestTransaction(),
        }),
      ).resolves.toEqual(notFound);
    });

    it.each([{}, { entryId: NO_ENTRY, transactionId: '7' }])(
      'refuses to guess what to undo from %j',
      async (choice) => {
        await expect(plan(choice as Choice)).rejects.toThrow(
          new RangeError('Pass entryId or transactionId, and not both.'),
        );
      },
    );
  });

  it('keeps the rows locked until its transaction ends', async () => {
    const transactionId = await latestTransaction();

    await inClinic({
      run: async (tx) => {
        await planAuditRevert({
          schema: SCHEMA,
          tables: ALLOWED,
          transactionId,
          tx,
        });
        const { rows } = await tx.query(
          `SELECT 1 FROM ${SCHEMA}.items WHERE xmax = pg_current_xact_id()::xid`,
        );

        expect(rows).toHaveLength(1);
      },
    });
  });
});
