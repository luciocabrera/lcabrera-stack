import type { Pool, PoolClient } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { getPool } from '../db/get-pool.util.ts';
import { assertTenantIsolation } from './assert-tenant-isolation.util.ts';
import { createSecondTenant } from './create-second-tenant.util.ts';
import { runProbes } from './run-probes.util.ts';
import { seedSecondTenant } from './seed-second-tenant.util.ts';
import { toNoTenantProbes } from './to-no-tenant-probes.util.ts';
import { toSecondTenantProbes } from './to-second-tenant-probes.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));
vi.mock('./create-second-tenant.util.ts', () => ({
  createSecondTenant: vi.fn(),
}));
vi.mock('./seed-second-tenant.util.ts', () => ({ seedSecondTenant: vi.fn() }));
vi.mock('./run-probes.util.ts', () => ({ runProbes: vi.fn() }));

const FIRST = '0198c0de-0000-7000-8000-00000000000a';
const SECOND = '0198c0de-0000-7000-8000-00000000000b';
const PERSON = '0198c0de-0000-7000-8000-000000000001';

const events: string[] = [];
const query = vi.fn(async (text: string) => {
  events.push(text);

  return { rowCount: 0, rows: [] };
});
const release = vi.fn(() => {
  events.push('release');
});
const client = { query, release } as unknown as PoolClient;
const connect = vi.fn(async () => client);
const seed = vi.fn();

const ARGS = {
  appRole: 'app_user',
  schema: 'app',
  seed,
  tables: ['notes'],
  tenantId: FIRST.toUpperCase(),
  tenants: 'tenants',
  userId: PERSON,
};

const SECOND_TENANT_PROBES = toSecondTenantProbes({
  appRole: 'app_user',
  first: FIRST,
  schema: 'app',
  second: SECOND,
  tables: ['notes'],
  userId: PERSON,
});
const NO_TENANT_PROBES = toNoTenantProbes({
  appRole: 'app_user',
  schema: 'app',
  tables: ['notes'],
});

type AnswerFailuresArgs = {
  readonly noTenant: readonly string[];
  readonly secondTenant: readonly string[];
};

const answerFailures = ({ noTenant, secondTenant }: AnswerFailuresArgs) => {
  vi.mocked(runProbes).mockImplementation(async ({ probes, tx }) => {
    events.push(`probes ${String(probes.length)} on ${String(tx === client)}`);
    const given = JSON.stringify(probes);

    if (given === JSON.stringify(SECOND_TENANT_PROBES)) {
      return [...secondTenant];
    }

    return given === JSON.stringify(NO_TENANT_PROBES)
      ? [...noTenant]
      : ['unexpected probes'];
  });
};

beforeEach(() => {
  events.length = 0;
  vi.clearAllMocks();
  vi.mocked(getPool).mockReturnValue({ connect } as unknown as Pool);
  vi.mocked(createSecondTenant).mockImplementation(async ({ tx }) => {
    events.push(`create on ${String(tx === client)}`);

    return SECOND;
  });
  vi.mocked(seedSecondTenant).mockImplementation(async ({ tx }) => {
    events.push(`seed on ${String(tx === client)}`);
  });
  answerFailures({ noTenant: [], secondTenant: [] });
});

describe('assertTenantIsolation', () => {
  it('seeds and probes a second tenant in one rolled-back transaction, then probes no tenant in another on the same connection', async () => {
    await expect(assertTenantIsolation(ARGS)).resolves.toBeUndefined();

    expect(events).toEqual([
      'BEGIN',
      'create on true',
      'seed on true',
      `probes ${String(SECOND_TENANT_PROBES.length)} on true`,
      'ROLLBACK',
      'BEGIN',
      `probes ${String(NO_TENANT_PROBES.length)} on true`,
      'ROLLBACK',
      'release',
    ]);
    expect(connect).toHaveBeenCalledOnce();
    expect(createSecondTenant).toHaveBeenCalledWith({
      target: '"app"."tenants"',
      tx: client,
    });
    expect(seedSecondTenant).toHaveBeenCalledWith({
      appRole: 'app_user',
      seed,
      tenantId: SECOND,
      tx: client,
    });
  });

  it('throws one error listing the failures of both transactions', async () => {
    answerFailures({
      noTenant: ['a read with no tenant found rows'],
      secondTenant: ['a read found rows', 'an insert was not refused'],
    });

    await expect(assertTenantIsolation(ARGS)).rejects.toThrow(
      new Error(
        'Tenant isolation does not hold:\n- a read found rows\n- an insert was not refused\n- a read with no tenant found rows',
      ),
    );
    expect(events.at(-1)).toBe('release');
  });

  it('releases the connection when the seed fails, after rolling back', async () => {
    const failure = new Error('seed exploded');
    vi.mocked(seedSecondTenant).mockRejectedValueOnce(failure);

    await expect(assertTenantIsolation(ARGS)).rejects.toBe(failure);
    expect(events).toEqual(['BEGIN', 'create on true', 'ROLLBACK', 'release']);
  });

  it.each([
    {
      args: { ...ARGS, tenantId: 'acme' },
      error: new RangeError('tenantId must be a uuid.'),
    },
    {
      args: { ...ARGS, tables: [] },
      error: new RangeError('tables must name at least one table.'),
    },
  ])('refuses $error.message before it connects', async ({ args, error }) => {
    await expect(assertTenantIsolation(args)).rejects.toThrow(error);
    expect(connect).not.toHaveBeenCalled();
  });

  it.each([
    { schema: 'app; DROP', tables: ['notes'], tenants: 'tenants' },
    { schema: 'app', tables: ['notes; DROP TABLE x'], tenants: 'tenants' },
    { schema: 'app', tables: ['notes'], tenants: 'tenants"' },
  ])(
    'refuses the unsafe names in $schema, $tables and $tenants before it connects',
    async ({ schema, tables, tenants }) => {
      await expect(
        assertTenantIsolation({ ...ARGS, schema, tables, tenants }),
      ).rejects.toThrow('Unsafe identifier');
      expect(connect).not.toHaveBeenCalled();
    },
  );
});
