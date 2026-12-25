import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { createSecondTenant } from './create-second-tenant.util.ts';

const SECOND = '0198c0de-0000-7000-8000-00000000000b';
const TARGET = '"app"."tenants"';

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

beforeEach(() => {
  query.mockReset();
});

describe('createSecondTenant', () => {
  it('inserts a tenant with a fresh id and a key made from it, and answers the id', async () => {
    query.mockResolvedValue({ rowCount: 1, rows: [{ id: SECOND }] });

    await expect(createSecondTenant({ target: TARGET, tx })).resolves.toBe(
      SECOND,
    );
    expect(query.mock.calls).toEqual([
      [
        `INSERT INTO "app"."tenants" (id, key, name) SELECT id, 'tenant-isolation-' || id::text, 'Tenant isolation check' FROM (SELECT uuidv7() AS id) AS created RETURNING id::text AS id`,
        [],
      ],
    ]);
  });

  it('throws when the insert answers no row', async () => {
    query.mockResolvedValue({ rowCount: 0, rows: [] });

    await expect(createSecondTenant({ target: TARGET, tx })).rejects.toThrow(
      new Error('"app"."tenants" returned no row for the second tenant.'),
    );
  });
});
