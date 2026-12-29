/**
 * The generated roles schema and the tenant role seed against a real Postgres 18 or
 * later: the guard, the constraints, the grants and what each tenant sees are claims the
 * text alone cannot prove. The scratch database and its roles come from
 * `testing/scratchDatabase.service.ts`, and the migration from
 * `testing/rolesMigration.service.ts`.
 */

import { beforeEach, describe, expect, it } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { StartingRole } from './permissions.types.ts';

import { deleteRows } from '../db/delete-rows.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import { ForeignKeyViolationError } from '../errors/foreign-key-violation.error.ts';
import { toSerializableDbError } from '../errors/to-serializable-db-error.util.ts';
import { toRolesMigrationSql } from '../testing/rolesMigration.service.ts';
import {
  DATABASE_URL,
  requireDatabaseUnderCi,
  runAsRole,
  SUFFIX,
  toRefusal,
  useScratchDatabase,
} from '../testing/scratchDatabase.service.ts';
import { definePermissions } from './define-permissions.util.ts';
import { seedTenantRoles } from './seed-tenant-roles.util.ts';
import { syncPermissions } from './sync-permissions.util.ts';

const SCRATCH = `server_roles_1898_${SUFFIX}`;
const OWNER = `roles_owner_${SUFFIX}`;
const APP = `roles_app_${SUFFIX}`;
const SCHEMA = 'app';

const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const USER_1 = '0198c0de-0000-7000-8000-000000000001';
const USER_2 = '0198c0de-0000-7000-8000-000000000002';

const PERMISSIONS = definePermissions({
  invoices: ['create', 'read'],
  project_notes: ['read', 'update'],
});

const EDITOR: StartingRole = {
  description: 'Writes notes',
  key: 'editor',
  name: 'Editor',
  permissions: ['read_project_notes', 'update_project_notes'],
};

const VIEWER: StartingRole = {
  key: 'viewer',
  name: 'Viewer',
  permissions: ['read_invoices', 'read_project_notes'],
};

const RESTRICT_VIOLATION = '23001';

type SeedAsOwnerArgs = {
  readonly roles?: readonly StartingRole[];
  readonly tenantId: string;
};

const asApp =
  (tenant: string) =>
  <TResult>(run: (tx: TransactionClient) => Promise<TResult>) =>
    runAsRole({ role: APP, run, settings: { 'app.tenant_id': tenant } });

const seedAsOwner = ({ roles = [EDITOR], tenantId }: SeedAsOwnerArgs) =>
  runAsRole({
    role: OWNER,
    run: (tx) => seedTenantRoles({ roles, schema: SCHEMA, tenantId, tx }),
  });

const readRoles = async () => {
  const { rows } = await getPool().query(
    `SELECT tenant_id::text AS tenant_id, key, name, description, is_system
     FROM ${SCHEMA}.roles ORDER BY tenant_id, key`,
  );

  return rows;
};

const readGrants = async () => {
  const { rows } = await getPool().query(
    `SELECT grants.tenant_id::text AS tenant_id, roles.key AS role, grants.permission_key
     FROM ${SCHEMA}.role_permissions AS grants
     JOIN ${SCHEMA}.roles AS roles ON (roles.tenant_id, roles.id) = (grants.tenant_id, grants.role_id)
     ORDER BY grants.tenant_id, roles.key, grants.permission_key`,
  );

  return rows;
};

const readVersions = async () => {
  const { rows } = await getPool().query(
    `SELECT 'roles' AS source, xmin::text AS version FROM ${SCHEMA}.roles
     UNION ALL SELECT 'grants', xmin::text FROM ${SCHEMA}.role_permissions
     UNION ALL SELECT 'log', count(*)::text FROM ${SCHEMA}.audit_log
     ORDER BY source, version`,
  );

  return rows;
};

const ownerId = async (tenant: string) => {
  const { rows } = await getPool().query<{ readonly id: string }>(
    `SELECT id FROM ${SCHEMA}.roles WHERE tenant_id = $1 AND is_system`,
    [tenant],
  );

  return rows[0]?.id;
};

describe.runIf(DATABASE_URL)('the roles schema against Postgres', () => {
  useScratchDatabase({
    migration: () =>
      toRolesMigrationSql({ app: APP, owner: OWNER, schema: SCHEMA }),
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
        ('${TENANT_A}', '${USER_1}', 'active'), ('${TENANT_A}', '${USER_2}', 'active'),
        ('${TENANT_B}', '${USER_1}', 'active');`);
    await runAsRole({
      role: OWNER,
      run: (tx) =>
        syncPermissions({ permissions: PERMISSIONS, schema: SCHEMA, tx }),
    });
  });

  it('forces row-level security on the three tenant tables and not on the global keys', async () => {
    const { rows } = await getPool().query(
      `SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class
       WHERE relnamespace = '${SCHEMA}'::regnamespace
         AND relname IN ('permissions', 'roles', 'role_permissions', 'user_roles')
       ORDER BY relname`,
    );

    expect(rows).toEqual([
      {
        relforcerowsecurity: false,
        relname: 'permissions',
        relrowsecurity: false,
      },
      {
        relforcerowsecurity: true,
        relname: 'role_permissions',
        relrowsecurity: true,
      },
      { relforcerowsecurity: true, relname: 'roles', relrowsecurity: true },
      {
        relforcerowsecurity: true,
        relname: 'user_roles',
        relrowsecurity: true,
      },
    ]);
  });

  it('shows the app role the roles, grants and holders of its own tenant only', async () => {
    await seedAsOwner({ tenantId: TENANT_A });
    await seedAsOwner({ roles: [VIEWER], tenantId: TENANT_B });
    await asApp(TENANT_A)((tx) =>
      tx.query(
        `INSERT INTO ${SCHEMA}.user_roles (user_id, role_id)
         SELECT $1, id FROM ${SCHEMA}.roles WHERE key = 'owner'`,
        [USER_1],
      ),
    );

    const seen = await asApp(TENANT_B)(async (tx) => {
      const roles = await tx.query(
        `SELECT key FROM ${SCHEMA}.roles ORDER BY key`,
      );
      const grants = await tx.query(
        `SELECT permission_key FROM ${SCHEMA}.role_permissions ORDER BY permission_key`,
      );
      const holders = await tx.query(
        `SELECT count(*)::int AS count FROM ${SCHEMA}.user_roles`,
      );

      return {
        grants: grants.rows,
        holders: holders.rows,
        roles: roles.rows,
      };
    });

    expect(seen).toEqual({
      grants: [
        { permission_key: 'read_invoices' },
        { permission_key: 'read_project_notes' },
      ],
      holders: [{ count: 0 }],
      roles: [{ key: 'owner' }, { key: 'viewer' }],
    });
  });

  describe('seedTenantRoles', () => {
    it('gives a new tenant its owner, holding no rows, and its starting roles with their keys', async () => {
      await expect(
        asApp(TENANT_A)((tx) =>
          seedTenantRoles({
            roles: [EDITOR, VIEWER],
            schema: SCHEMA,
            tenantId: TENANT_A,
            tx,
          }),
        ),
      ).resolves.toEqual({ created: ['editor', 'owner', 'viewer'] });

      expect(await readRoles()).toEqual([
        {
          description: 'Writes notes',
          is_system: false,
          key: 'editor',
          name: 'Editor',
          tenant_id: TENANT_A,
        },
        {
          description: null,
          is_system: true,
          key: 'owner',
          name: 'Owner',
          tenant_id: TENANT_A,
        },
        {
          description: null,
          is_system: false,
          key: 'viewer',
          name: 'Viewer',
          tenant_id: TENANT_A,
        },
      ]);
      expect(await readGrants()).toEqual([
        {
          permission_key: 'read_project_notes',
          role: 'editor',
          tenant_id: TENANT_A,
        },
        {
          permission_key: 'update_project_notes',
          role: 'editor',
          tenant_id: TENANT_A,
        },
        {
          permission_key: 'read_invoices',
          role: 'viewer',
          tenant_id: TENANT_A,
        },
        {
          permission_key: 'read_project_notes',
          role: 'viewer',
          tenant_id: TENANT_A,
        },
      ]);
    });

    it('changes nothing when it runs again', async () => {
      await seedAsOwner({ roles: [EDITOR, VIEWER], tenantId: TENANT_A });
      const versions = await readVersions();

      await expect(
        seedAsOwner({ roles: [EDITOR, VIEWER], tenantId: TENANT_A }),
      ).resolves.toEqual({
        created: [],
      });
      expect(await readVersions()).toEqual(versions);
    });

    it('leaves a role the tenant edited alone and adds a starting role listed later', async () => {
      await seedAsOwner({ tenantId: TENANT_A });
      await asApp(TENANT_A)((tx) =>
        tx.query(
          `DELETE FROM ${SCHEMA}.role_permissions WHERE permission_key = 'update_project_notes'`,
        ),
      );

      await expect(
        seedAsOwner({ roles: [EDITOR, VIEWER], tenantId: TENANT_A }),
      ).resolves.toEqual({
        created: ['viewer'],
      });
      expect(await readGrants()).toEqual([
        {
          permission_key: 'read_project_notes',
          role: 'editor',
          tenant_id: TENANT_A,
        },
        {
          permission_key: 'read_invoices',
          role: 'viewer',
          tenant_id: TENANT_A,
        },
        {
          permission_key: 'read_project_notes',
          role: 'viewer',
          tenant_id: TENANT_A,
        },
      ]);
    });

    it('seeds every tenant that exists from one transaction as the owner role', async () => {
      await runAsRole({
        role: OWNER,
        run: async (tx) => {
          const { rows } = await tx.query<{ readonly id: string }>(
            `SELECT id FROM ${SCHEMA}.tenants ORDER BY id`,
          );

          for (const { id } of rows) {
            await seedTenantRoles({
              roles: [EDITOR],
              schema: SCHEMA,
              tenantId: id,
              tx,
            });
          }
        },
      });

      const roles = await readRoles();

      expect(
        roles.map(({ key, tenant_id }) => `${String(tenant_id)}:${key}`),
      ).toEqual([
        `${TENANT_A}:editor`,
        `${TENANT_A}:owner`,
        `${TENANT_B}:editor`,
        `${TENANT_B}:owner`,
      ]);
    });

    it('names the owner role as it is told', async () => {
      await runAsRole({
        role: OWNER,
        run: (tx) =>
          seedTenantRoles({
            owner: { description: 'Holds every key', name: 'Eigentümer' },
            roles: [],
            schema: SCHEMA,
            tenantId: TENANT_A,
            tx,
          }),
      });

      expect(await readRoles()).toEqual([
        {
          description: 'Holds every key',
          is_system: true,
          key: 'owner',
          name: 'Eigentümer',
          tenant_id: TENANT_A,
        },
      ]);
    });

    it('refuses a key no permission declares, and writes nothing', async () => {
      await expect(
        seedAsOwner({
          roles: [
            { key: 'auditor', name: 'Auditor', permissions: ['read_audit'] },
          ],
          tenantId: TENANT_A,
        }),
      ).rejects.toMatchObject({
        cause: expect.objectContaining({ code: '23503' }),
      });
      expect(await readRoles()).toEqual([]);
    });

    it('refuses to write into a tenant other than the one the transaction set', async () => {
      await expect(
        asApp(TENANT_B)((tx) =>
          seedTenantRoles({
            roles: [],
            schema: SCHEMA,
            tenantId: TENANT_A,
            tx,
          }),
        ),
      ).rejects.toMatchObject({
        cause: expect.objectContaining({ code: '42501' }),
      });
    });
  });

  describe('the system role guard', () => {
    beforeEach(async () => {
      await seedAsOwner({ tenantId: TENANT_A });
    });

    it.each([
      { label: 'the app role', role: APP },
      { label: 'the owner role', role: OWNER },
    ])('refuses deleting the system role as $label', async ({ role }) => {
      await expect(
        runAsRole({
          role,
          run: (tx) =>
            tx.query(`DELETE FROM ${SCHEMA}.roles WHERE key = 'owner'`),
          settings: { 'app.tenant_id': TENANT_A },
        }),
      ).rejects.toMatchObject({
        code: RESTRICT_VIOLATION,
        message: 'The system role "owner" cannot be deleted.',
      });
    });

    it('reports the refusal through an executor as a foreign-key violation that names no constraint', async () => {
      const deleting = asApp(TENANT_A)((tx) =>
        deleteRows({
          filters: [{ column: 'key', operator: 'eq', value: 'owner' }],
          schema: SCHEMA,
          table: 'roles',
          tx,
        }),
      );

      await expect(deleting).rejects.toThrow(ForeignKeyViolationError);
      await expect(deleting).rejects.toMatchObject({
        fields: { code: RESTRICT_VIOLATION, constraint: undefined },
      });
    });

    it('gives a client the general message, because the guard is not a foreign key', async () => {
      const refusal = await toRefusal(
        asApp(TENANT_A)((tx) =>
          deleteRows({
            filters: [{ column: 'key', operator: 'eq', value: 'owner' }],
            schema: SCHEMA,
            table: 'roles',
            tx,
          }),
        ),
      );

      expect(toSerializableDbError(refusal)).toStrictEqual({
        code: RESTRICT_VIOLATION,
        kind: 'db-failed',
        message: 'The database rejected the operation.',
      });
    });

    it.each([
      { change: "key = 'admin'" },
      { change: `id = '${USER_1}'` },
      { change: `tenant_id = '${TENANT_B}'` },
    ])('refuses changing the system role with $change', async ({ change }) => {
      await expect(
        getPool().query(
          `UPDATE ${SCHEMA}.roles SET ${change} WHERE key = 'owner'`,
        ),
      ).rejects.toMatchObject({
        code: RESTRICT_VIOLATION,
        message:
          'Only the name and description of the system role "owner" can change.',
      });
    });

    it.each([
      { key: 'owner', value: false },
      { key: 'editor', value: true },
    ])(
      'refuses setting is_system to $value on $key',
      async ({ key, value }) => {
        await expect(
          asApp(TENANT_A)((tx) =>
            tx.query(
              `UPDATE ${SCHEMA}.roles SET is_system = $1 WHERE key = $2`,
              [value, key],
            ),
          ),
        ).rejects.toMatchObject({
          code: RESTRICT_VIOLATION,
          message: `The role "${key}" cannot become or stop being the system role.`,
        });
      },
    );

    it('refuses a permission row for the system role, inserted or moved onto it', async () => {
      const owner = await ownerId(TENANT_A);
      const message =
        'The system role holds every key, so it takes no rows in role_permissions.';

      await expect(
        asApp(TENANT_A)((tx) =>
          tx.query(
            `INSERT INTO ${SCHEMA}.role_permissions (role_id, permission_key) VALUES ($1, 'read_invoices')`,
            [owner],
          ),
        ),
      ).rejects.toMatchObject({ code: RESTRICT_VIOLATION, message });
      await expect(
        asApp(TENANT_A)((tx) =>
          tx.query(`UPDATE ${SCHEMA}.role_permissions SET role_id = $1`, [
            owner,
          ]),
        ),
      ).rejects.toMatchObject({ code: RESTRICT_VIOLATION, message });
    });

    it.each([
      { code: '23514', constraint: 'roles_system_is_owner', key: 'admin' },
      { code: '23505', constraint: 'roles_tenant_id_key_key', key: 'owner' },
    ])(
      'refuses a second system role keyed $key',
      async ({ code, constraint, key }) => {
        await expect(
          asApp(TENANT_A)((tx) =>
            tx.query(
              `INSERT INTO ${SCHEMA}.roles (key, name, is_system) VALUES ($1, 'Second', true)`,
              [key],
            ),
          ),
        ).rejects.toMatchObject({ code, constraint });
      },
    );

    it.each([
      { constraint: 'roles_system_is_owner', key: 'owner' },
      { constraint: 'roles_key_snake_case', key: 'Editor' },
      { constraint: 'roles_key_snake_case', key: 'project__lead' },
    ])('refuses a role keyed $key', async ({ constraint, key }) => {
      await expect(
        asApp(TENANT_B)((tx) =>
          tx.query(
            `INSERT INTO ${SCHEMA}.roles (key, name) VALUES ($1, 'Role')`,
            [key],
          ),
        ),
      ).rejects.toMatchObject({ code: '23514', constraint });
    });

    it('allows renaming and describing the system role, and logs it', async () => {
      await asApp(TENANT_A)((tx) =>
        tx.query(
          `UPDATE ${SCHEMA}.roles SET name = 'Admin', description = 'Runs the tenant' WHERE key = 'owner'`,
        ),
      );

      const roles = await readRoles();

      expect(roles.find(({ key }) => key === 'owner')).toEqual({
        description: 'Runs the tenant',
        is_system: true,
        key: 'owner',
        name: 'Admin',
        tenant_id: TENANT_A,
      });

      const { rows } = await getPool().query(
        `SELECT changes FROM ${SCHEMA}.roles_log WHERE action = 'update'`,
      );

      expect(rows).toEqual([
        {
          changes: {
            description: [null, 'Runs the tenant'],
            name: ['Owner', 'Admin'],
          },
        },
      ]);
    });

    it('deletes a role that is not the system role, with its grants and holders', async () => {
      await asApp(TENANT_A)(async (tx) => {
        await tx.query(
          `INSERT INTO ${SCHEMA}.user_roles (user_id, role_id)
           SELECT $1, id FROM ${SCHEMA}.roles WHERE key = 'editor'`,
          [USER_2],
        );
        await tx.query(`DELETE FROM ${SCHEMA}.roles WHERE key = 'editor'`);
      });

      const { rows } = await getPool().query(
        `SELECT (SELECT count(*)::int FROM ${SCHEMA}.role_permissions) AS grants,
                (SELECT count(*)::int FROM ${SCHEMA}.user_roles) AS holders`,
      );

      expect(rows).toEqual([{ grants: 0, holders: 0 }]);
      expect(await readRoles()).toMatchObject([{ key: 'owner' }]);
    });
  });

  describe('the grants', () => {
    it.each([
      `INSERT INTO ${SCHEMA}.permissions (key, resource, action) VALUES ('read_audit', 'audit', 'read')`,
      `UPDATE ${SCHEMA}.permissions SET retired_at = now()`,
      `DELETE FROM ${SCHEMA}.permissions`,
      `TRUNCATE ${SCHEMA}.permissions`,
    ])('refuses the app role %s on permissions', async (statement) => {
      await expect(
        asApp(TENANT_A)((tx) => tx.query(statement)),
      ).rejects.toMatchObject({ code: '42501' });
    });

    it('lets the app role read permissions', async () => {
      await expect(
        asApp(TENANT_A)((tx) =>
          tx.query(
            `SELECT key FROM ${SCHEMA}.permissions WHERE retired_at IS NULL ORDER BY key`,
          ),
        ),
      ).resolves.toMatchObject({
        rows: PERMISSIONS.map(({ key }) => ({ key })).toSorted((left, right) =>
          left.key.localeCompare(right.key),
        ),
      });
    });

    it('refuses a holder who is not a member of the tenant, and drops the roles of one who leaves', async () => {
      await seedAsOwner({ roles: [], tenantId: TENANT_B });

      await expect(
        asApp(TENANT_B)((tx) =>
          tx.query(
            `INSERT INTO ${SCHEMA}.user_roles (user_id, role_id)
             SELECT $1, id FROM ${SCHEMA}.roles WHERE key = 'owner'`,
            [USER_2],
          ),
        ),
      ).rejects.toMatchObject({ code: '23503' });

      await asApp(TENANT_B)(async (tx) => {
        await tx.query(
          `INSERT INTO ${SCHEMA}.user_roles (user_id, role_id)
           SELECT $1, id FROM ${SCHEMA}.roles WHERE key = 'owner'`,
          [USER_1],
        );
        await tx.query(`DELETE FROM ${SCHEMA}.memberships WHERE user_id = $1`, [
          USER_1,
        ]);
      });

      const { rows } = await getPool().query(
        `SELECT count(*)::int AS count FROM ${SCHEMA}.user_roles`,
      );

      expect(rows).toEqual([{ count: 0 }]);
    });
  });

  describe('roles_log', () => {
    it('shows each tenant the changes to its own roles, grants and holders, and no key', async () => {
      await seedAsOwner({ tenantId: TENANT_A });
      await seedAsOwner({ roles: [VIEWER], tenantId: TENANT_B });
      await asApp(TENANT_A)((tx) =>
        tx.query(
          `INSERT INTO ${SCHEMA}.user_roles (user_id, role_id)
           SELECT $1, id FROM ${SCHEMA}.roles WHERE key = 'editor'`,
          [USER_1],
        ),
      );
      await runAsRole({
        role: OWNER,
        run: (tx) =>
          syncPermissions({
            permissions: definePermissions({ invoices: ['read'] }),
            schema: SCHEMA,
            tx,
          }),
        settings: { 'app.tenant_id': TENANT_A },
      });

      const count = (source: string) =>
        asApp(TENANT_A)(async (tx) => {
          const { rows } = await tx.query(
            `SELECT table_name, tenant_id::text AS tenant_id, count(*)::int AS count
             FROM ${SCHEMA}.${source} GROUP BY table_name, tenant_id ORDER BY table_name`,
          );

          return rows;
        });

      expect(await count('audit_log')).toContainEqual({
        count: 3,
        table_name: 'permissions',
        tenant_id: TENANT_A,
      });

      const { rows: untenanted } = await getPool().query(
        `SELECT action, count(*)::int AS count FROM ${SCHEMA}.audit_log
         WHERE table_name = 'permissions' AND tenant_id IS NULL GROUP BY action`,
      );

      expect(untenanted).toEqual([{ action: 'insert', count: 4 }]);
      expect(await count('roles_log')).toEqual([
        { count: 2, table_name: 'role_permissions', tenant_id: TENANT_A },
        { count: 2, table_name: 'roles', tenant_id: TENANT_A },
        { count: 1, table_name: 'user_roles', tenant_id: TENANT_A },
      ]);
    });

    it('is read-only for the app role', async () => {
      await expect(
        asApp(TENANT_A)((tx) => tx.query(`DELETE FROM ${SCHEMA}.roles_log`)),
      ).rejects.toMatchObject({ code: '42501' });
    });
  });
});

requireDatabaseUnderCi('roles');
