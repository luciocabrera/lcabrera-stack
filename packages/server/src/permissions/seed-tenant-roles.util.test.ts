import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { StartingRole } from './permissions.types.ts';

import { withTransaction } from '../db/with-transaction.util.ts';
import { fakeTx } from '../testing/fakeTransaction.service.ts';
import { seedTenantRoles } from './seed-tenant-roles.util.ts';
import { writeTenantRoles } from './write-tenant-roles.util.ts';

vi.mock(
  '../db/with-transaction.util.ts',
  () => import('../testing/fakeTransaction.service.ts'),
);
vi.mock('./write-tenant-roles.util.ts', () => ({ writeTenantRoles: vi.fn() }));

const TENANT = '0198C0DE-0000-7000-8000-00000000000A';
const roles: readonly StartingRole[] = [
  { key: 'editor', name: 'Editor', permissions: ['read_notes'] },
];
const result = { created: ['editor', 'owner'] };
const tx = { query: vi.fn() } as unknown as TransactionClient;
const targets = {
  rolePermissions: '"app"."role_permissions"',
  roles: '"app"."roles"',
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(writeTenantRoles).mockResolvedValue(result);
});

describe('seedTenantRoles', () => {
  it('writes on the transaction it is given, for the lowercased tenant, opening none', async () => {
    await expect(
      seedTenantRoles({ roles, schema: 'app', tenantId: TENANT, tx }),
    ).resolves.toBe(result);
    expect(writeTenantRoles).toHaveBeenCalledExactlyOnceWith({
      owner: { name: 'Owner' },
      roles,
      targets,
      tenantId: TENANT.toLowerCase(),
      tx,
    });
    expect(withTransaction).not.toHaveBeenCalled();
  });

  it('opens a transaction of its own without one, and passes the owner it is given', async () => {
    const owner = { description: 'Holds every key', name: 'Admin' };

    await expect(
      seedTenantRoles({
        owner,
        roles: [],
        schema: 'tenant_data',
        tenantId: TENANT,
      }),
    ).resolves.toBe(result);
    expect(withTransaction).toHaveBeenCalledOnce();
    expect(writeTenantRoles).toHaveBeenCalledExactlyOnceWith({
      owner,
      roles: [],
      targets: {
        rolePermissions: '"tenant_data"."role_permissions"',
        roles: '"tenant_data"."roles"',
      },
      tenantId: TENANT.toLowerCase(),
      tx: fakeTx,
    });
  });

  it.each([
    {
      args: { schema: 'app; DROP TABLE x' },
      error: 'Unsafe identifier: "app; DROP TABLE x"',
    },
    { args: { tenantId: 'tenant-a' }, error: 'tenantId must be a uuid.' },
    {
      args: { roles: [{ key: 'Editor', name: 'Editor', permissions: [] }] },
      error: 'The role "Editor" must be snake_case',
    },
  ])(
    'refuses $error before it borrows a connection',
    async ({ args, error }) => {
      await expect(
        seedTenantRoles({ roles, schema: 'app', tenantId: TENANT, ...args }),
      ).rejects.toThrow(error);
      expect(withTransaction).not.toHaveBeenCalled();
      expect(writeTenantRoles).not.toHaveBeenCalled();
    },
  );
});
