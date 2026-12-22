import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { Actor, TransactionClient } from './db.types.ts';

import { getPool } from './get-pool.util.ts';
import { setActor } from './set-actor.util.ts';

vi.mock('./get-pool.util.ts', () => ({ getPool: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const USER = '0198c0de-0000-7000-8000-000000000002';
const ACTOR_SQL = `SELECT set_config('app.actor_id', $1, true), set_config('app.actor_kind', $2, true)`;

const poolQuery = vi.fn();
const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

const statements = () => query.mock.calls.map(([text]) => text);

beforeEach(() => {
  poolQuery.mockReset();
  query.mockReset();
  query.mockResolvedValue({ rowCount: 1, rows: [] });
  vi.mocked(getPool).mockReturnValue({ query: poolQuery } as unknown as Pool);
});

describe('setActor', () => {
  it('sets the tenant, then the actor id and kind as bound text', async () => {
    await setActor({ actor: { id: USER, kind: 'user' }, tenantId: TENANT, tx });

    expect(statements()).toEqual([
      expect.stringContaining(`set_config('app.tenant_id', $1, true)`),
      ACTOR_SQL,
    ]);
    expect(query.mock.calls[0]?.[1]).toEqual([TENANT]);
    expect(query.mock.calls[1]?.[1]).toEqual([USER, 'user']);
    expect(poolQuery).not.toHaveBeenCalled();
  });

  it('sets no actor when the transaction already runs for another tenant', async () => {
    query.mockResolvedValue({ rowCount: 0, rows: [] });

    await expect(
      setActor({ actor: { id: 'cron', kind: 'script' }, tenantId: TENANT, tx }),
    ).rejects.toThrow('This transaction already runs for another tenant.');
    expect(statements()).not.toContain(ACTOR_SQL);
  });

  it.each([
    {
      actor: { id: 'not-a-uuid', kind: 'user' } as Actor,
      name: 'an invalid actor',
      tenantId: TENANT,
    },
    {
      actor: { id: 'cron', kind: 'script' } as Actor,
      name: 'an invalid tenant',
      tenantId: 'acme',
    },
  ])('refuses $name before it queries', async ({ actor, tenantId }) => {
    await expect(setActor({ actor, tenantId, tx })).rejects.toThrow(RangeError);
    expect(query).not.toHaveBeenCalled();
  });
});
