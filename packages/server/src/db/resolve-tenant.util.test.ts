import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { getPool } from './get-pool.util.ts';
import { resolveTenant } from './resolve-tenant.util.ts';

vi.mock('./get-pool.util.ts', () => ({ getPool: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const tenants = { schema: 'app', table: 'tenants' };

const query = vi.fn();

beforeEach(() => {
  query.mockReset();
  query.mockResolvedValue({ rows: [{ id: TENANT }] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('resolveTenant', () => {
  it('reads the id of the row whose key TENANT_KEY names', async () => {
    await expect(
      resolveTenant({ ...tenants, env: { TENANT_KEY: 'acme' } }),
    ).resolves.toBe(TENANT);
    expect(query.mock.calls).toEqual([
      [
        'SELECT "id"::text AS "id" FROM "app"."tenants" WHERE "key" = $1',
        ['acme'],
      ],
    ]);
  });

  it.each([
    { count: 'no row', rows: [] },
    { count: 'more than one row', rows: [{ id: TENANT }, { id: TENANT }] },
  ])(
    'names the key and the table when $count has that key',
    async ({ count, rows }) => {
      query.mockResolvedValue({ rows });

      await expect(
        resolveTenant({ ...tenants, env: { TENANT_KEY: 'acme' } }),
      ).rejects.toThrow(
        new Error(
          `TENANT_KEY is "acme", and ${count} of app.tenants has that key.`,
        ),
      );
    },
  );

  it('fails before it queries when TENANT_KEY is unset', async () => {
    await expect(resolveTenant({ ...tenants, env: {} })).rejects.toThrow(
      'TENANT_KEY must name the tenant this process serves',
    );
    expect(query).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: 'a quoted schema',
      schema: 'app"; DROP TABLE x; --',
      table: 'tenants',
    },
    { name: 'an upper-case table', schema: 'app', table: 'Tenants' },
  ])('refuses $name before it queries', async ({ schema, table }) => {
    await expect(
      resolveTenant({ env: { TENANT_KEY: 'acme' }, schema, table }),
    ).rejects.toThrow('Unsafe identifier');
    expect(query).not.toHaveBeenCalled();
  });
});
