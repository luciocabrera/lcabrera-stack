import type { Pool, PoolClient } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { getPool } from './get-pool.util.ts';
import { withTenant } from './with-tenant.util.ts';

vi.mock('./get-pool.util.ts', () => ({ getPool: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';

const query = vi.fn();
const release = vi.fn();
const connect = vi.fn();
const poolQuery = vi.fn();

const statements = () => query.mock.calls.map(([text]) => text);

beforeEach(() => {
  query.mockReset();
  release.mockReset();
  connect.mockReset();
  poolQuery.mockReset();
  query.mockResolvedValue({ rowCount: 1, rows: [] });
  connect.mockResolvedValue({ query, release } as unknown as PoolClient);
  vi.mocked(getPool).mockReturnValue({
    connect,
    query: poolQuery,
  } as unknown as Pool);
});

describe('withTenant', () => {
  it('sets the tenant first inside the transaction, runs, commits and releases', async () => {
    const result = await withTenant({
      run: async (tx) => {
        await tx.query('SELECT 1');

        return 'done';
      },
      tenantId: TENANT,
    });

    expect(result).toBe('done');
    expect(statements()).toEqual([
      'BEGIN',
      expect.stringContaining(`set_config('app.tenant_id', $1, true)`),
      'SELECT 1',
      'COMMIT',
    ]);
    expect(query.mock.calls[1]?.[1]).toEqual([TENANT]);
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('sets no actor', async () => {
    await withTenant({ run: async () => undefined, tenantId: TENANT });

    expect(statements().join('\n')).not.toContain('app.actor');
  });

  it('hands the callback the borrowed connection', async () => {
    const run = vi.fn().mockResolvedValue(undefined);

    await withTenant({ run, tenantId: TENANT });

    expect(run).toHaveBeenCalledWith(await connect.mock.results[0]?.value);
  });

  it('rolls back and rethrows when the callback rejects', async () => {
    const failure = new Error('write exploded');

    await expect(
      withTenant({
        run: async () => {
          throw failure;
        },
        tenantId: TENANT,
      }),
    ).rejects.toBe(failure);
    expect(statements().at(-1)).toBe('ROLLBACK');
    expect(release).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: 'a missing tenant', tenantId: undefined as unknown as string },
    { name: 'a tenant that is not a uuid', tenantId: 'acme' },
  ])(
    'throws on $name before a query reaches the pool',
    async ({ tenantId }) => {
      const run = vi.fn();

      await expect(withTenant({ run, tenantId })).rejects.toThrow(
        new RangeError('tenantId must be a uuid.'),
      );
      expect(connect).not.toHaveBeenCalled();
      expect(poolQuery).not.toHaveBeenCalled();
      expect(run).not.toHaveBeenCalled();
    },
  );
});
