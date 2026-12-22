import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from './db.types.ts';

import { getPool } from './get-pool.util.ts';
import { setTenant } from './set-tenant.util.ts';

vi.mock('./get-pool.util.ts', () => ({ getPool: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const SQL = `SELECT set_config('app.tenant_id', $1, true) WHERE coalesce(nullif(current_setting('app.tenant_id', true), ''), $1) = $1`;

const poolQuery = vi.fn();
const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

beforeEach(() => {
  poolQuery.mockReset();
  query.mockReset();
  query.mockResolvedValue({ rowCount: 1, rows: [{ set_config: TENANT }] });
  vi.mocked(getPool).mockReturnValue({ query: poolQuery } as unknown as Pool);
});

describe('setTenant', () => {
  it('sets the tenant transaction-locally, unless another one is set, through a bound parameter', async () => {
    await setTenant({ tenantId: TENANT, tx });

    expect(query.mock.calls).toEqual([[SQL, [TENANT]]]);
    expect(poolQuery).not.toHaveBeenCalled();
  });

  it('sends the tenant in lower case', async () => {
    await setTenant({ tenantId: TENANT.toUpperCase(), tx });

    expect(query.mock.calls[0]?.[1]).toEqual([TENANT]);
  });

  it('refuses to switch a transaction that already runs for another tenant', async () => {
    query.mockResolvedValue({ rowCount: 0, rows: [] });

    await expect(setTenant({ tenantId: TENANT, tx })).rejects.toThrow(
      new Error('This transaction already runs for another tenant.'),
    );
  });

  it('refuses a tenant id that is not a uuid before it queries', async () => {
    await expect(setTenant({ tenantId: 'acme', tx })).rejects.toThrow(
      RangeError,
    );
    expect(query).not.toHaveBeenCalled();
  });
});
