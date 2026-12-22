import type { Pool, PoolClient } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { Actor } from './db.types.ts';

import { getPool } from './get-pool.util.ts';
import { withActor } from './with-actor.util.ts';

vi.mock('./get-pool.util.ts', () => ({ getPool: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const USER = '0198c0de-0000-7000-8000-000000000002';
const actor: Actor = { id: USER, kind: 'user' };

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

describe('withActor', () => {
  it('sets the tenant and the actor inside the transaction before it runs', async () => {
    const result = await withActor({
      actor,
      run: async (tx) => {
        await tx.query('SELECT 1');

        return 7;
      },
      tenantId: TENANT,
    });

    expect(result).toBe(7);
    expect(statements()).toEqual([
      'BEGIN',
      expect.stringContaining(`set_config('app.tenant_id', $1, true)`),
      expect.stringContaining(`set_config('app.actor_id', $1, true)`),
      'SELECT 1',
      'COMMIT',
    ]);
    expect(query.mock.calls[1]?.[1]).toEqual([TENANT]);
    expect(query.mock.calls[2]?.[1]).toEqual([USER, 'user']);
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('hands the callback the borrowed connection', async () => {
    const run = vi.fn().mockResolvedValue(undefined);

    await withActor({ actor, run, tenantId: TENANT });

    expect(run).toHaveBeenCalledWith(await connect.mock.results[0]?.value);
  });

  it('rolls back and rethrows when the callback rejects', async () => {
    const failure = new Error('write exploded');

    await expect(
      withActor({
        actor,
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
    {
      actor,
      message: 'tenantId must be a uuid.',
      name: 'a missing tenant',
      tenantId: undefined as unknown as string,
    },
    {
      actor,
      message: 'tenantId must be a uuid.',
      name: 'a tenant that is not a uuid',
      tenantId: 'acme',
    },
    {
      actor: { id: 'nightly-import', kind: 'user' } as Actor,
      message: 'a user must have a uuid id',
      name: 'a user whose id is not a uuid',
      tenantId: TENANT,
    },
  ])(
    'throws on $name before a query reaches the pool',
    async ({ actor: given, message, tenantId }) => {
      const run = vi.fn();

      await expect(withActor({ actor: given, run, tenantId })).rejects.toThrow(
        message,
      );
      expect(connect).not.toHaveBeenCalled();
      expect(poolQuery).not.toHaveBeenCalled();
      expect(run).not.toHaveBeenCalled();
    },
  );
});
