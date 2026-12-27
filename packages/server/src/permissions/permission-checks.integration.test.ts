/**
 * The permission reads against a real Postgres 18 or later: the union of a person's roles,
 * what the tenant setting hides, the owner-row lock and the "own" filters a list and its
 * count share are claims a mocked client reports green on whether or not they hold. The
 * lock is tested on two connections of their own, so the two changes really overlap.
 */

import { Client } from 'pg';
import { assert, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type {
  ColumnReference,
  QueryFilter,
  ReadJoin,
} from '../db/query-builder/query-builder.types.ts';
import type { OwnRule } from './permissions.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { getRowsCount } from '../db/get-rows-count.util.ts';
import { selectRows } from '../db/select-rows.util.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import { toRolesMigrationSql } from '../testing/rolesMigration.service.ts';
import {
  DATABASE_URL,
  readBackendPid,
  requireDatabaseUnderCi,
  runAsRole,
  SUFFIX,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { canActOn } from './can-act-on.util.ts';
import { definePermissions } from './define-permissions.util.ts';
import { isLastOwner } from './is-last-owner.util.ts';
import { loadUserPermissions } from './load-user-permissions.util.ts';
import { syncPermissions } from './sync-permissions.util.ts';
import { toOwnFilters } from './to-own-filters.util.ts';

const SCRATCH = `server_permission_checks_1828_${SUFFIX}`;
const OWNER = `checks_owner_${SUFFIX}`;
const APP = `checks_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';
const USER_2 = '0198c0de-0000-7000-8000-000000000002';
const USER_3 = '0198c0de-0000-7000-8000-000000000003';
const PROJECT_1 = '0198c0de-0000-7000-8000-0000000000f1';
const PROJECT_2 = '0198c0de-0000-7000-8000-0000000000f2';

const ROLE = {
  A_CLERK: '0198c0de-0000-7000-8000-0000000a0300',
  A_EDITOR: '0198c0de-0000-7000-8000-0000000a0200',
  A_OWNER: '0198c0de-0000-7000-8000-0000000a0100',
  A_WRITER: '0198c0de-0000-7000-8000-0000000a0400',
  B_AUDITOR: '0198c0de-0000-7000-8000-0000000b0200',
  B_OWNER: '0198c0de-0000-7000-8000-0000000b0100',
};

const DECLARED = {
  invoices: ['read', 'void'],
  notes: ['archive', 'delete', 'read', 'read_own', 'update', 'update_own'],
};

const migration =
  () => `${toRolesMigrationSql({ app: APP, owner: OWNER, schema: SCHEMA })}
SET ROLE ${OWNER};
CREATE TABLE ${SCHEMA}.projects (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL,
  lead_user_id uuid,
  PRIMARY KEY (tenant_id, id)
);
CREATE TABLE ${SCHEMA}.notes (
  tenant_id uuid NOT NULL,
  id integer NOT NULL,
  project_id uuid NOT NULL,
  assignee_id uuid,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, project_id) REFERENCES ${SCHEMA}.projects (tenant_id, id)
);
${toRowSecuritySql({ schema: SCHEMA, table: 'projects' })}
${toRowSecuritySql({ schema: SCHEMA, table: 'notes' })}
GRANT SELECT ON ${SCHEMA}.projects, ${SCHEMA}.notes TO ${APP};
RESET ROLE;`;

const SEED = `
TRUNCATE ${SCHEMA}.audit_log, ${SCHEMA}.notes, ${SCHEMA}.projects, ${SCHEMA}.user_roles,
  ${SCHEMA}.role_permissions, ${SCHEMA}.roles, ${SCHEMA}.permissions, ${SCHEMA}.memberships,
  ${SCHEMA}.tenants;
INSERT INTO ${SCHEMA}.tenants (id, key, name) VALUES
  ('${TENANT_A}', 'a', 'Tenant A'), ('${TENANT_B}', 'b', 'Tenant B');
INSERT INTO ${SCHEMA}.memberships (tenant_id, user_id, status) VALUES
  ('${TENANT_A}', '${USER_1}', 'active'), ('${TENANT_A}', '${USER_2}', 'active'),
  ('${TENANT_A}', '${USER_3}', 'active'), ('${TENANT_B}', '${USER_2}', 'active');
INSERT INTO ${SCHEMA}.roles (tenant_id, id, key, name, is_system) VALUES
  ('${TENANT_A}', '${ROLE.A_OWNER}', 'owner', 'Owner', true),
  ('${TENANT_A}', '${ROLE.A_EDITOR}', 'editor', 'Editor', false),
  ('${TENANT_A}', '${ROLE.A_CLERK}', 'clerk', 'Clerk', false),
  ('${TENANT_A}', '${ROLE.A_WRITER}', 'writer', 'Writer', false),
  ('${TENANT_B}', '${ROLE.B_OWNER}', 'owner', 'Owner', true),
  ('${TENANT_B}', '${ROLE.B_AUDITOR}', 'auditor', 'Auditor', false);`;

const GRANTS = `
INSERT INTO ${SCHEMA}.role_permissions (tenant_id, role_id, permission_key) VALUES
  ('${TENANT_A}', '${ROLE.A_EDITOR}', 'read_notes'),
  ('${TENANT_A}', '${ROLE.A_EDITOR}', 'update_own_notes'),
  ('${TENANT_A}', '${ROLE.A_EDITOR}', 'archive_notes'),
  ('${TENANT_A}', '${ROLE.A_CLERK}', 'read_invoices'),
  ('${TENANT_A}', '${ROLE.A_WRITER}', 'update_notes'),
  ('${TENANT_B}', '${ROLE.B_AUDITOR}', 'void_invoices');
INSERT INTO ${SCHEMA}.user_roles (tenant_id, user_id, role_id) VALUES
  ('${TENANT_A}', '${USER_1}', '${ROLE.A_OWNER}'),
  ('${TENANT_A}', '${USER_2}', '${ROLE.A_EDITOR}'),
  ('${TENANT_A}', '${USER_2}', '${ROLE.A_CLERK}'),
  ('${TENANT_A}', '${USER_3}', '${ROLE.A_WRITER}'),
  ('${TENANT_B}', '${USER_2}', '${ROLE.B_OWNER}'),
  ('${TENANT_B}', '${USER_2}', '${ROLE.B_AUDITOR}');
INSERT INTO ${SCHEMA}.projects (tenant_id, id, lead_user_id) VALUES
  ('${TENANT_A}', '${PROJECT_1}', '${USER_2}'), ('${TENANT_A}', '${PROJECT_2}', '${USER_1}');
INSERT INTO ${SCHEMA}.notes (tenant_id, id, project_id, assignee_id) VALUES
  ('${TENANT_A}', 1, '${PROJECT_1}', '${USER_1}'),
  ('${TENANT_A}', 2, '${PROJECT_1}', '${USER_2}'),
  ('${TENANT_A}', 3, '${PROJECT_2}', '${USER_2}'),
  ('${TENANT_A}', 4, '${PROJECT_2}', NULL);`;

const sync = (declaration: Readonly<Record<string, readonly string[]>>) =>
  runAsRole({
    role: OWNER,
    run: (tx) =>
      syncPermissions({
        permissions: definePermissions(declaration),
        schema: SCHEMA,
        tx,
      }),
  });

type AsRoleArgs = {
  readonly name: string;
  readonly tenant?: string;
};

type LoadArgs = {
  readonly as?: AsRoleArgs;
  readonly userId: string;
};

const asRole =
  ({ name, tenant = TENANT_A }: AsRoleArgs) =>
  <TResult>(run: (tx: TransactionClient) => Promise<TResult>) =>
    runAsRole({ role: name, run, settings: { 'app.tenant_id': tenant } });

const load = ({ as = { name: APP }, userId }: LoadArgs) =>
  asRole(as)(async (tx) => {
    const permissions = await loadUserPermissions({
      membersTable: 'memberships',
      schema: SCHEMA,
      tx,
      userId,
    });

    return { isOwner: permissions.isOwner, keys: [...permissions] };
  });

const toScratchUrl = () => {
  const url = new URL(String(DATABASE_URL));
  url.pathname = `/${SCRATCH}`;

  return url.href;
};

const openTenantTransaction = async () => {
  const client = new Client({ connectionString: toScratchUrl() });

  await client.connect();
  await client.query('BEGIN');
  await client.query("SELECT set_config('role', $1, true)", [APP]);
  await client.query("SELECT set_config('app.tenant_id', $1, true)", [
    TENANT_A,
  ]);

  return client;
};

const waitUntilBlocked = (pid: number | undefined) =>
  vi.waitFor(
    async () => {
      const { rows } = await getPool().query(
        'SELECT cardinality(pg_blocking_pids($1)) > 0 AS blocked',
        [pid],
      );

      expect(rows).toEqual([{ blocked: true }]);
    },
    { interval: 20, timeout: 5000 },
  );

const OWNER_CHANGES = {
  disable: (userId: string) =>
    `UPDATE ${SCHEMA}.memberships SET status = 'disabled'
     WHERE tenant_id = '${TENANT_A}' AND user_id = '${userId}'`,
  remove: (userId: string) =>
    `DELETE FROM ${SCHEMA}.user_roles
     WHERE tenant_id = '${TENANT_A}' AND user_id = '${userId}' AND role_id = '${ROLE.A_OWNER}'`,
};

const readActiveOwners = async () => {
  const { rows } = await getPool().query<{ readonly user_id: string }>(
    `SELECT holder.user_id FROM ${SCHEMA}.user_roles AS holder
     JOIN ${SCHEMA}.memberships AS membership USING (tenant_id, user_id)
     WHERE holder.tenant_id = $1 AND holder.role_id = $2 AND membership.status = 'active'`,
    [TENANT_A, ROLE.A_OWNER],
  );

  return rows.map(({ user_id }) => user_id);
};

const NOTE_FIELDS = ['assignee_id', 'id', 'project_id', 'tenant_id'];
const PROJECT_JOIN: ReadJoin = {
  alias: 'project',
  allowedColumns: ['lead_user_id'],
  foreignKey: ['tenant_id', 'project_id'],
  kind: 'inner',
};

const readNotes = (filters: readonly QueryFilter<ColumnReference>[]) =>
  asRole({ name: APP })(async (tx) => {
    const read = {
      allowedColumns: NOTE_FIELDS,
      filters,
      joins: [PROJECT_JOIN],
      schema: SCHEMA,
      table: 'notes',
      tx,
    };
    const rows = await selectRows<{ readonly id: number }>({
      ...read,
      fields: ['id'],
      sort: [{ column: 'id', direction: 'asc' }],
    });
    const count = await getRowsCount({ ...read, column: 'id' });

    return { count, ids: rows.map(({ id }) => id) };
  });

describe.runIf(DATABASE_URL)('the permission checks against Postgres', () => {
  useScratchDatabase({
    migration,
    name: SCRATCH,
    owner: OWNER,
    roles: [APP],
  });

  beforeEach(async () => {
    await getPool().query(SEED);
    await sync(DECLARED);
    await getPool().query(GRANTS);
    await sync({ ...DECLARED, notes: DECLARED.notes.slice(1) });
  });

  describe('canActOn', () => {
    const actOn = ({
      granterId,
      name = APP,
      userId,
    }: {
      readonly granterId: string;
      readonly name?: string;
      readonly userId: string;
    }) =>
      asRole({ name })(async (tx) => {
        const granter = await loadUserPermissions({
          membersTable: 'memberships',
          schema: SCHEMA,
          tx,
          userId: granterId,
        });

        return canActOn({
          granter,
          membersTable: 'memberships',
          schema: SCHEMA,
          tx,
          userId,
        });
      });

    it.each(['active', 'invited', 'disabled'])(
      'lets only an owner act on an owner whose membership is %s',
      async (status) => {
        await getPool().query(
          `INSERT INTO ${SCHEMA}.user_roles (tenant_id, user_id, role_id) VALUES ($1, $2, $3)`,
          [TENANT_A, USER_3, ROLE.A_OWNER],
        );
        await getPool().query(
          `UPDATE ${SCHEMA}.memberships SET status = $1 WHERE tenant_id = $2 AND user_id = $3`,
          [status, TENANT_A, USER_3],
        );
        await getPool().query(
          `INSERT INTO ${SCHEMA}.user_roles (tenant_id, user_id, role_id) VALUES ($1, $2, $3)`,
          [TENANT_A, USER_2, ROLE.A_WRITER],
        );

        await expect(
          actOn({ granterId: USER_2, userId: USER_3 }),
        ).resolves.toBe(false);
        await expect(
          actOn({ granterId: USER_1, userId: USER_3 }),
        ).resolves.toBe(true);
      },
    );

    it.each(['active', 'disabled'])(
      'refuses a person whose role gives a key the granter lacks while the membership is %s',
      async (status) => {
        await getPool().query(
          `UPDATE ${SCHEMA}.memberships SET status = $1 WHERE tenant_id = $2 AND user_id = $3`,
          [status, TENANT_A, USER_3],
        );

        await expect(
          actOn({ granterId: USER_2, userId: USER_3 }),
        ).resolves.toBe(false);
      },
    );

    it.each([
      { as: 'the app role', name: APP },
      { as: 'a role that bypasses the policy', name: OWNER },
    ])(
      'counts no retired key and no role of another tenant, as $as',
      async ({ name }) => {
        await expect(
          actOn({ granterId: USER_2, name, userId: USER_2 }),
        ).resolves.toBe(true);
      },
    );

    it('lets not even an owner act on someone who is a member of another tenant only', async () => {
      await getPool().query(
        `DELETE FROM ${SCHEMA}.memberships WHERE tenant_id = $1 AND user_id = $2`,
        [TENANT_A, USER_2],
      );

      await expect(
        actOn({ granterId: USER_1, name: OWNER, userId: USER_2 }),
      ).resolves.toBe(false);
    });
  });

  describe('loadUserPermissions', () => {
    it.each([
      {
        expected: {
          isOwner: false,
          keys: [
            'read_invoices',
            'read_notes',
            'read_own_notes',
            'update_own_notes',
          ],
        },
        holds: 'two roles, one with a wider key and one retired key',
        userId: USER_2,
      },
      {
        expected: {
          isOwner: false,
          keys: ['update_notes', 'update_own_notes'],
        },
        holds: 'a wider update key',
        userId: USER_3,
      },
      {
        expected: {
          isOwner: true,
          keys: [
            'delete_notes',
            'read_invoices',
            'read_notes',
            'read_own_notes',
            'update_notes',
            'update_own_notes',
            'void_invoices',
          ],
        },
        holds: 'the system role',
        userId: USER_1,
      },
    ])(
      'answers the union of the tenant roles of a person holding $holds',
      async ({ expected, userId }) => {
        await expect(load({ userId })).resolves.toEqual(expected);
      },
    );

    it.each(['invited', 'disabled'])(
      'counts a person with the system role and the membership status %s as no owner, as isLastOwner does',
      async (status) => {
        await getPool().query(
          `INSERT INTO ${SCHEMA}.user_roles (tenant_id, user_id, role_id) VALUES ($1, $2, $3)`,
          [TENANT_A, USER_2, ROLE.A_OWNER],
        );
        await getPool().query(
          `UPDATE ${SCHEMA}.memberships SET status = $1 WHERE tenant_id = $2 AND user_id = $3`,
          [status, TENANT_A, USER_2],
        );

        await expect(load({ userId: USER_2 })).resolves.toEqual({
          isOwner: false,
          keys: [
            'read_invoices',
            'read_notes',
            'read_own_notes',
            'update_own_notes',
          ],
        });
        await expect(
          asRole({ name: APP })((tx) =>
            isLastOwner({
              membersTable: 'memberships',
              schema: SCHEMA,
              tx,
              userId: USER_1,
            }),
          ),
        ).resolves.toBe(true);
      },
    );

    it('never answers a role of another tenant, even to a role that bypasses the policy', async () => {
      const inTenantA = {
        isOwner: false,
        keys: [
          'read_invoices',
          'read_notes',
          'read_own_notes',
          'update_own_notes',
        ],
      };

      await expect(
        load({ as: { name: OWNER }, userId: USER_2 }),
      ).resolves.toEqual(inTenantA);
      await expect(
        load({ as: { name: APP, tenant: TENANT_B }, userId: USER_2 }),
      ).resolves.toEqual({
        isOwner: true,
        keys: expect.arrayContaining(['void_invoices']),
      });
      await expect(
        load({ as: { name: OWNER, tenant: '' }, userId: USER_2 }),
      ).resolves.toEqual({
        isOwner: false,
        keys: [],
      });
    });
  });

  describe('isLastOwner', () => {
    beforeEach(async () => {
      await getPool().query(
        `INSERT INTO ${SCHEMA}.user_roles (tenant_id, user_id, role_id)
         VALUES ($1, $2, $3)`,
        [TENANT_A, USER_2, ROLE.A_OWNER],
      );
    });

    it.each([
      { first: 'remove', second: 'remove' },
      { first: 'remove', second: 'disable' },
      { first: 'disable', second: 'remove' },
      { first: 'disable', second: 'disable' },
    ] as const)(
      'leaves one active owner when two connections $first and $second the two owners at once',
      async ({ first, second }) => {
        const one = await openTenantTransaction();
        const two = await openTenantTransaction();

        try {
          const pid = await readBackendPid(two);

          await expect(
            isLastOwner({
              membersTable: 'memberships',
              schema: SCHEMA,
              tx: one,
              userId: USER_1,
            }),
          ).resolves.toBe(false);
          await one.query(OWNER_CHANGES[first](USER_1));

          const secondCheck = isLastOwner({
            membersTable: 'memberships',
            schema: SCHEMA,
            tx: two,
            userId: USER_2,
          });

          await Promise.race([waitUntilBlocked(pid), secondCheck]);
          await one.query('COMMIT');

          if (!(await secondCheck)) {
            await two.query(OWNER_CHANGES[second](USER_2));
          }

          await two.query('COMMIT');
        } finally {
          await Promise.all([one.end(), two.end()]);
        }

        await expect(readActiveOwners()).resolves.toEqual([USER_2]);
      },
    );

    it.each([
      { expected: false, userId: USER_3, who: 'a person who is no owner' },
      { expected: false, userId: USER_1, who: 'one of two active owners' },
    ])('answers $expected for $who', async ({ expected, userId }) => {
      await expect(
        asRole({ name: APP })((tx) =>
          isLastOwner({
            membersTable: 'memberships',
            schema: SCHEMA,
            tx,
            userId,
          }),
        ),
      ).resolves.toBe(expected);
    });

    it('counts only the active owners of the tenant the transaction set', async () => {
      await getPool().query(OWNER_CHANGES.disable(USER_2));

      await expect(
        asRole({ name: OWNER })((tx) =>
          isLastOwner({
            membersTable: 'memberships',
            schema: SCHEMA,
            tx,
            userId: USER_1,
          }),
        ),
      ).resolves.toBe(true);
    });
  });

  describe('toOwnFilters', () => {
    const byAssignee: OwnRule = { column: 'assignee_id' };

    it.each([
      {
        expected: { count: 4, ids: [1, 2, 3, 4] },
        held: ['read_notes', 'read_own_notes'],
        rule: byAssignee,
        userId: USER_2,
        when: 'the wider key, so every row',
      },
      {
        expected: { count: 2, ids: [2, 3] },
        held: ['read_own_notes'],
        rule: byAssignee,
        userId: USER_2,
        when: 'the own key, ruled by a column',
      },
      {
        expected: { count: 2, ids: [3, 4] },
        held: ['read_own_notes'],
        rule: { column: { column: 'lead_user_id', source: 'project' } },
        userId: USER_1,
        when: 'the own key, ruled by a joined column',
      },
      {
        expected: { count: 2, ids: [1, 2] },
        held: ['read_own_notes'],
        rule: { column: 'project_id', values: [PROJECT_1] },
        userId: USER_1,
        when: 'the own key, ruled by values',
      },
      {
        expected: { count: 0, ids: [] },
        held: ['read_own_notes'],
        rule: { column: 'assignee_id', values: [] },
        userId: USER_1,
        when: 'the own key, ruled by no values',
      },
    ])(
      'filters the list and its count alike for $when',
      async ({ expected, held, rule, userId }) => {
        const own = toOwnFilters({
          action: 'read',
          permissions: new Set(held),
          resource: 'notes',
          rule,
          userId,
        });

        assert(own.allowed);
        await expect(readNotes(own.filters)).resolves.toEqual(expected);
      },
    );

    it('answers allowed false, and no filter, without either key', async () => {
      const permissions = await load({ userId: USER_3 });

      expect(
        toOwnFilters({
          action: 'read',
          permissions: new Set(permissions.keys),
          resource: 'notes',
          rule: byAssignee,
          userId: USER_3,
        }),
      ).toEqual({ allowed: false });
    });
  });
});

requireDatabaseUnderCi('permission checks');
