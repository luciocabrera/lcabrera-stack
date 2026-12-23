import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { writeTenantRoles } from './write-tenant-roles.util.ts';

const TENANT = '0198c0de-0000-7000-8000-00000000000a';

const SEED_SQL = `WITH seeded AS (
  INSERT INTO "app"."roles" (tenant_id, key, name, description, is_system)
  SELECT $1::uuid, * FROM unnest($2::text[], $3::text[], $4::text[], $5::boolean[])
  ON CONFLICT (tenant_id, key) DO NOTHING
  RETURNING id, key
), granted AS (
  INSERT INTO "app"."role_permissions" (tenant_id, role_id, permission_key)
  SELECT $1::uuid, seeded.id, pair.permission_key
  FROM seeded JOIN unnest($6::text[], $7::text[]) AS pair (role_key, permission_key)
    ON pair.role_key = seeded.key
  ON CONFLICT DO NOTHING
)
SELECT key FROM seeded`;

const targets = {
  rolePermissions: '"app"."role_permissions"',
  roles: '"app"."roles"',
};

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

beforeEach(() => {
  query.mockReset();
  query.mockResolvedValue({ rows: [] });
});

describe('writeTenantRoles', () => {
  it('writes the owner as the system role first, then each starting role and its keys, in one statement', async () => {
    await writeTenantRoles({
      owner: { name: 'Owner' },
      roles: [
        {
          description: 'Writes notes',
          key: 'editor',
          name: 'Editor',
          permissions: ['read_notes', 'update_notes'],
        },
        { key: 'guest', name: 'Guest', permissions: [] },
        { key: 'viewer', name: 'Viewer', permissions: ['read_notes'] },
      ],
      targets,
      tenantId: TENANT,
      tx,
    });

    expect(query.mock.calls).toEqual([
      [
        SEED_SQL,
        [
          TENANT,
          ['owner', 'editor', 'guest', 'viewer'],
          ['Owner', 'Editor', 'Guest', 'Viewer'],
          [undefined, 'Writes notes', undefined, undefined],
          [true, false, false, false],
          ['editor', 'editor', 'viewer'],
          ['read_notes', 'update_notes', 'read_notes'],
        ],
      ],
    ]);
  });

  it('writes the owner it is given and no key for it', async () => {
    await writeTenantRoles({
      owner: { description: 'Holds every key', name: 'Admin' },
      roles: [],
      targets,
      tenantId: TENANT,
      tx,
    });

    expect(query.mock.calls).toEqual([
      [
        SEED_SQL,
        [TENANT, ['owner'], ['Admin'], ['Holds every key'], [true], [], []],
      ],
    ]);
  });

  it('answers the sorted keys of the roles it created', async () => {
    query.mockResolvedValueOnce({
      rows: [{ key: 'viewer' }, { key: 'owner' }, { key: 'editor' }],
    });

    await expect(
      writeTenantRoles({
        owner: { name: 'Owner' },
        roles: [],
        targets,
        tenantId: TENANT,
        tx,
      }),
    ).resolves.toEqual({ created: ['editor', 'owner', 'viewer'] });
  });

  it('answers no key when every role was there already', async () => {
    await expect(
      writeTenantRoles({
        owner: { name: 'Owner' },
        roles: [],
        targets,
        tenantId: TENANT,
        tx,
      }),
    ).resolves.toEqual({ created: [] });
  });
});
