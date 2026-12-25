import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { seedSecondTenant } from './seed-second-tenant.util.ts';

const SECOND = '0198c0de-0000-7000-8000-00000000000b';

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

beforeEach(() => {
  query.mockReset();
  query.mockResolvedValue({ rowCount: 1, rows: [] });
});

describe('seedSecondTenant', () => {
  it('runs the seed on the transaction after it sets the app role and the second tenant', async () => {
    const seed = vi.fn(async () => undefined);

    await seedSecondTenant({ appRole: 'app_user', seed, tenantId: SECOND, tx });

    expect(query.mock.calls).toEqual([
      [
        "SELECT set_config('role', $1, true), set_config('app.tenant_id', $2, true)",
        ['app_user', SECOND],
      ],
    ]);
    expect(seed.mock.calls).toEqual([[{ tenantId: SECOND, tx }]]);
    expect(query.mock.invocationCallOrder[0]).toBeLessThan(
      seed.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it('lets a failing seed through', async () => {
    const failure = new Error('seed exploded');

    await expect(
      seedSecondTenant({
        appRole: 'app_user',
        seed: async () => {
          throw failure;
        },
        tenantId: SECOND,
        tx,
      }),
    ).rejects.toBe(failure);
  });
});
