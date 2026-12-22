/**
 * The change-log generators against a real Postgres 18 or later: what a trigger writes, as
 * which role, and who can read it back are claims the text alone cannot prove. The scratch
 * database and its two roles come from `testing/scratchDatabase.service.ts`.
 */

import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import {
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from '../tenancy/tenancy.constants.ts';
import { toAppRoleSql } from '../tenancy/to-app-role-sql.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import {
  DATABASE_URL,
  readBackendPid,
  requireDatabaseUnderCi,
  runAsRole,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { toAuditFunctionSql } from './to-audit-function-sql.util.ts';
import { toAuditLogTableSql } from './to-audit-log-table-sql.util.ts';
import { toAuditTriggerSql } from './to-audit-trigger-sql.util.ts';

const SCRATCH = `server_audit_1822_${SUFFIX}`;
const OWNER = `audit_owner_${SUFFIX}`;
const APP = `audit_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';
const USER_2 = '0198c0de-0000-7000-8000-000000000002';

const AUDIT_COLUMNS = `created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid`;

const migration = () => `${POSTGRES_VERSION_GUARD_SQL}
CREATE SCHEMA ${SCHEMA} AUTHORIZATION ${OWNER};
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.people (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  ${AUDIT_COLUMNS}
);
CREATE TABLE ${SCHEMA}.notes (
  ${TENANT_ID_COLUMN_SQL},
  id integer NOT NULL,
  body text NOT NULL,
  secret text,
  views integer NOT NULL DEFAULT 0,
  ${AUDIT_COLUMNS},
  PRIMARY KEY (tenant_id, id)
);
${toRowSecuritySql({ schema: SCHEMA, table: 'notes' })}
RESET ROLE;
${toAppRoleSql({ owner: OWNER, role: APP, schema: SCHEMA, tables: ['notes', 'people'] })}
SET ROLE ${OWNER};
${toAuditLogTableSql({ role: APP, schema: SCHEMA })}
${toAuditFunctionSql({ schema: SCHEMA })}
${toAuditTriggerSql({ ignore: ['views'], key: ['tenant_id', 'id'], redact: ['secret'], schema: SCHEMA, table: 'notes' })}
${toAuditTriggerSql({ key: ['id'], schema: SCHEMA, table: 'people' })}
RESET ROLE;`;

type ActAsArgs<TResult> = {
  readonly actorId?: string;
  readonly actorKind?: string;
  readonly role?: string;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenant?: string;
};

const actAs = <TResult>({
  actorId,
  actorKind,
  role = APP,
  run,
  tenant,
}: ActAsArgs<TResult>) =>
  runAsRole({
    role,
    run,
    settings: Object.fromEntries(
      [
        ['app.tenant_id', tenant],
        ['app.actor_id', actorId],
        ['app.actor_kind', actorKind],
      ].filter(([, value]) => value !== undefined),
    ),
  });

const asUser =
  (actorId: string) =>
  <TResult>(run: (tx: TransactionClient) => Promise<TResult>) =>
    actAs({ actorId, actorKind: 'user', run, tenant: TENANT_A });

type LogRow = {
  readonly action: string;
  readonly actor_id: null | string;
  readonly actor_kind: string;
  readonly changes: unknown;
  readonly row_key: unknown;
  readonly table_name: string;
  readonly tenant_id: null | string;
  readonly transaction_id: string;
};

const readLog = async (tx?: TransactionClient) => {
  const { rows } = await (tx ?? getPool()).query<LogRow>(
    `SELECT tenant_id, table_name, row_key, action, changes, actor_id, actor_kind,
       transaction_id::text AS transaction_id
     FROM ${SCHEMA}.audit_log ORDER BY at, id`,
  );

  return rows;
};

const readNote = async (id: number) => {
  const { rows } = await getPool().query(
    `SELECT created_at, created_by, updated_at, updated_by FROM ${SCHEMA}.notes WHERE id = $1`,
    [id],
  );

  return rows[0];
};

const insertNote = (tx: TransactionClient) =>
  tx.query(
    `INSERT INTO ${SCHEMA}.notes (id, body, secret) VALUES (1, 'first', 'hunter2')`,
  );

const insertPerson = (tx: TransactionClient) =>
  tx.query(`INSERT INTO ${SCHEMA}.people (id, name) VALUES ($1, 'Ada')`, [
    USER_2,
  ]);

const readTransactionId = async (tx: TransactionClient) => {
  const { rows } = await tx.query<{ readonly id: string }>(
    'SELECT pg_current_xact_id()::text AS id',
  );

  return rows[0]?.id;
};

requireDatabaseUnderCi('change-log');

describe.runIf(DATABASE_URL)('the change log in Postgres', () => {
  useScratchDatabase({ migration, name: SCRATCH, owner: OWNER, roles: [APP] });

  beforeEach(async () => {
    await getPool().query(
      `TRUNCATE ${SCHEMA}.audit_log, ${SCHEMA}.notes, ${SCHEMA}.people`,
    );
  });

  describe('a tenant table with a composite key', () => {
    it('logs an insert as the new row, with the actor, the tenant and the transaction', async () => {
      const transactionId = await asUser(USER_1)(async (tx) => {
        await insertNote(tx);

        return readTransactionId(tx);
      });

      await expect(readLog()).resolves.toEqual([
        {
          action: 'insert',
          actor_id: USER_1,
          actor_kind: 'user',
          changes: {
            body: 'first',
            created_at: expect.any(String),
            created_by: USER_1,
            id: 1,
            secret: null,
            tenant_id: TENANT_A,
            updated_at: expect.any(String),
            updated_by: USER_1,
            views: 0,
          },
          row_key: { id: 1, tenant_id: TENANT_A },
          table_name: 'notes',
          tenant_id: TENANT_A,
          transaction_id: transactionId,
        },
      ]);
    });

    it('fills both pairs of audit columns on insert', async () => {
      await asUser(USER_1)(insertNote);

      const note = await readNote(1);

      expect(note).toEqual({
        created_at: expect.any(Date),
        created_by: USER_1,
        updated_at: note?.created_at,
        updated_by: USER_1,
      });
    });

    it('logs an update as the changed columns, the redacted one with no value', async () => {
      await asUser(USER_1)(insertNote);
      const created = await readNote(1);

      await asUser(USER_2)((tx) =>
        tx.query(
          `UPDATE ${SCHEMA}.notes
           SET body = 'second', secret = 'hunter3', created_by = $1, created_at = now() - interval '1 day'
           WHERE id = 1`,
          [USER_2],
        ),
      );

      const updated = await readNote(1);

      expect(updated).toEqual({
        created_at: created?.created_at,
        created_by: USER_1,
        updated_at: expect.any(Date),
        updated_by: USER_2,
      });
      expect(Number(updated?.updated_at)).toBeGreaterThan(
        Number(created?.updated_at),
      );
      await expect(readLog()).resolves.toMatchObject([
        { action: 'insert' },
        {
          action: 'update',
          actor_id: USER_2,
          changes: { body: ['first', 'second'], secret: null },
          row_key: { id: 1, tenant_id: TENANT_A },
          tenant_id: TENANT_A,
        },
      ]);
    });

    it('keys an update that changes the key by the new key', async () => {
      await asUser(USER_1)(insertNote);
      await asUser(USER_1)((tx) =>
        tx.query(`UPDATE ${SCHEMA}.notes SET id = 2 WHERE id = 1`),
      );

      await expect(readLog()).resolves.toMatchObject([
        { row_key: { id: 1, tenant_id: TENANT_A } },
        { changes: { id: [1, 2] }, row_key: { id: 2, tenant_id: TENANT_A } },
      ]);
    });

    it('logs no row for an update that touches only ignored columns', async () => {
      await asUser(USER_1)(insertNote);
      await asUser(USER_2)((tx) =>
        tx.query(
          `UPDATE ${SCHEMA}.notes SET views = views + 1, updated_at = now(), updated_by = $1`,
          [USER_1],
        ),
      );

      await expect(readNote(1)).resolves.toMatchObject({
        updated_by: USER_2,
      });
      await expect(readLog()).resolves.toMatchObject([{ action: 'insert' }]);
    });

    it('logs a delete as the old row, the redacted column with no value', async () => {
      await asUser(USER_1)(insertNote);
      await asUser(USER_2)((tx) =>
        tx.query(`DELETE FROM ${SCHEMA}.notes WHERE id = 1`),
      );

      const log = await readLog();

      expect(log[1]).toMatchObject({
        action: 'delete',
        actor_id: USER_2,
        changes: { body: 'first', created_by: USER_1, id: 1, secret: null },
        row_key: { id: 1, tenant_id: TENANT_A },
        tenant_id: TENANT_A,
      });
    });

    it("logs the row's own tenant, not the transaction's", async () => {
      await actAs({
        role: OWNER,
        run: (tx) =>
          tx.query(
            `INSERT INTO ${SCHEMA}.notes (tenant_id, id, body) VALUES ($1, 1, 'theirs')`,
            [TENANT_B],
          ),
        tenant: TENANT_A,
      });

      await expect(readLog()).resolves.toMatchObject([
        { row_key: { id: 1, tenant_id: TENANT_B }, tenant_id: TENANT_B },
      ]);
    });

    it('keeps one tenant from reading the log rows of another', async () => {
      await asUser(USER_1)(insertNote);
      await actAs({
        actorId: USER_2,
        actorKind: 'user',
        run: insertNote,
        tenant: TENANT_B,
      });

      await expect(actAs({ run: readLog, tenant: TENANT_A })).resolves.toEqual([
        expect.objectContaining({ tenant_id: TENANT_A }),
      ]);
      await expect(actAs({ run: readLog, tenant: TENANT_B })).resolves.toEqual([
        expect.objectContaining({ tenant_id: TENANT_B }),
      ]);
      await expect(actAs({ run: readLog })).resolves.toEqual([]);
    });
  });

  describe('the actor', () => {
    it.each([
      { actorId: undefined, actorKind: undefined, name: 'no setting' },
      { actorId: '', actorKind: '', name: 'empty settings' },
      { actorId: '', actorKind: 'user', name: 'a kind and no id' },
    ])(
      'logs kind system and no actor for $name, and the write succeeds',
      async ({ actorId, actorKind }) => {
        await actAs({ actorId, actorKind, run: insertNote, tenant: TENANT_A });

        await expect(readNote(1)).resolves.toMatchObject({
          created_by: null,
          updated_by: null,
        });
        await expect(readLog()).resolves.toMatchObject([
          { action: 'insert', actor_id: null, actor_kind: 'system' },
        ]);
      },
    );

    it('logs no actor on a connection whose last transaction had one', async () => {
      const pid = await asUser(USER_1)(async (tx) => {
        await insertNote(tx);

        return readBackendPid(tx);
      });

      expect(pid).toEqual(expect.any(Number));

      await actAs({
        run: async (tx) => {
          expect(await readBackendPid(tx)).toBe(pid);
          await tx.query(`DELETE FROM ${SCHEMA}.notes`);
        },
        tenant: TENANT_A,
      });

      await expect(readLog()).resolves.toMatchObject([
        { actor_id: USER_1, actor_kind: 'user' },
        { actor_id: null, actor_kind: 'system' },
      ]);
    });

    it('keeps the kind of an actor whose id is not a uuid, with no actor id', async () => {
      await actAs({
        actorId: 'nightly-import',
        actorKind: 'script',
        run: insertNote,
        tenant: TENANT_A,
      });

      await expect(readLog()).resolves.toMatchObject([
        { actor_id: null, actor_kind: 'script' },
      ]);
    });
  });

  describe('a table with no tenant column', () => {
    it('logs the tenant of the transaction', async () => {
      await asUser(USER_1)(insertPerson);

      await expect(readLog()).resolves.toMatchObject([
        {
          action: 'insert',
          row_key: { id: USER_2 },
          table_name: 'people',
          tenant_id: TENANT_A,
        },
      ]);
      await expect(actAs({ run: readLog, tenant: TENANT_A })).resolves.toEqual([
        expect.objectContaining({ table_name: 'people' }),
      ]);
    });

    it('logs no tenant when the transaction has none, a row only the owner sees', async () => {
      await actAs({
        actorId: USER_1,
        actorKind: 'user',
        run: insertPerson,
      });

      await expect(readLog()).resolves.toMatchObject([
        { actor_id: USER_1, table_name: 'people', tenant_id: null },
      ]);
      await expect(actAs({ role: OWNER, run: readLog })).resolves.toMatchObject(
        [{ tenant_id: null }],
      );
      await expect(actAs({ run: readLog })).resolves.toEqual([]);
      await expect(actAs({ run: readLog, tenant: TENANT_A })).resolves.toEqual(
        [],
      );
    });
  });

  describe('the log table', () => {
    it.each([
      {
        name: 'an update',
        text: `UPDATE ${SCHEMA}.audit_log SET action = 'x'`,
      },
      {
        name: 'an insert',
        text: `INSERT INTO ${SCHEMA}.audit_log (tenant_id, table_name, row_key, action, changes, actor_kind)
          VALUES ('${TENANT_A}', 'notes', '{}', 'insert', '{}', 'user')`,
      },
      { name: 'a delete', text: `DELETE FROM ${SCHEMA}.audit_log` },
      { name: 'a truncate', text: `TRUNCATE ${SCHEMA}.audit_log` },
    ])('refuses $name by the app role', async ({ text }) => {
      await asUser(USER_1)(insertNote);

      await expect(
        asUser(USER_1)((tx) => tx.query(text)),
      ).rejects.toMatchObject({ code: '42501' });
      await expect(readLog()).resolves.toHaveLength(1);
    });

    it('grants the app role SELECT and nothing more', async () => {
      const privileges = [
        'SELECT',
        'INSERT',
        'UPDATE',
        'DELETE',
        'TRUNCATE',
        'REFERENCES',
        'TRIGGER',
      ];
      const { rows } = await getPool().query<{ readonly allowed: boolean }>(
        `SELECT has_table_privilege($1, $2, privilege) AS allowed
         FROM unnest($3::text[]) AS privilege`,
        [APP, `${SCHEMA}.audit_log`, privileges],
      );

      expect(rows.map((row) => row.allowed)).toEqual([
        true,
        false,
        false,
        false,
        false,
        false,
        false,
      ]);
    });

    it('lets the owner role delete old rows', async () => {
      await asUser(USER_1)(insertNote);

      await expect(
        actAs({
          role: OWNER,
          run: (tx) => tx.query(`DELETE FROM ${SCHEMA}.audit_log`),
        }),
      ).resolves.toMatchObject({ rowCount: 1 });
    });

    it('has row-level security and no trigger of its own', async () => {
      const { rows } = await getPool().query(
        `SELECT relrowsecurity, relforcerowsecurity,
           (SELECT count(*)::integer FROM pg_trigger WHERE tgrelid = class.oid) AS triggers
         FROM pg_class AS class WHERE oid = '${SCHEMA}.audit_log'::regclass`,
      );

      expect(rows).toEqual([
        { relforcerowsecurity: true, relrowsecurity: true, triggers: 0 },
      ]);
    });
  });

  describe('the trigger function', () => {
    it('runs as its owner with a fixed search path, and PUBLIC cannot run it', async () => {
      const { rows } = await getPool().query(
        `SELECT prosecdef, proconfig, proowner::regrole::text AS owner,
           has_function_privilege('public', oid, 'EXECUTE') AS public_execute
         FROM pg_proc WHERE proname = 'audit_row'`,
      );

      expect(rows).toEqual([
        {
          owner: OWNER,
          proconfig: [`search_path=pg_catalog, ${SCHEMA}, pg_temp`],
          prosecdef: true,
          public_execute: false,
        },
      ]);
    });
  });
});
