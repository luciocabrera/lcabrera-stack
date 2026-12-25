import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { Probe } from './test-helpers.types.ts';

import { QueryRefusedError } from '../errors/query-refused.error.ts';
import { probeStatement } from './probe-statement.util.ts';

const TENANT = '0198c0de-0000-7000-8000-00000000000a';

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

const withoutTenant = {
  action: 'a read',
  expect: 'none',
  failure: 'a read found rows',
  role: 'app_user',
  text: 'SELECT 1 FROM "app"."notes" WHERE tenant_id = $1',
  values: [TENANT],
} satisfies Probe;

const probe = { ...withoutTenant, tenantId: TENANT } satisfies Probe;

const pgError = (code: string) => Object.assign(new Error('refused'), { code });

type FailOnArgs = {
  readonly failure: Error;
  readonly text: string;
};

const failOn = ({ failure, text }: FailOnArgs) => {
  query.mockImplementation(async (statement: string) => {
    if (statement === text) {
      throw failure;
    }

    return { rowCount: 1, rows: [] };
  });
};

beforeEach(() => {
  query.mockReset();
  query.mockResolvedValue({ rowCount: 1, rows: [] });
});

describe('probeStatement', () => {
  it('runs the statement as the role and tenant inside a savepoint it rolls back and releases', async () => {
    query.mockImplementation(async (text: string) => ({
      rowCount: text === probe.text ? 3 : 1,
      rows: [],
    }));

    await expect(probeStatement({ probe, tx })).resolves.toEqual({
      code: undefined,
      rowCount: 3,
    });
    expect(query.mock.calls).toEqual([
      ['SAVEPOINT tenant_isolation_probe', []],
      ["SELECT set_config('role', $1, true)", ['app_user']],
      ["SELECT set_config('app.tenant_id', $1, true)", [TENANT]],
      [probe.text, [TENANT]],
      ['ROLLBACK TO SAVEPOINT tenant_isolation_probe', []],
      ['RELEASE SAVEPOINT tenant_isolation_probe', []],
    ]);
  });

  it('leaves the tenant as the connection has it when the probe names none', async () => {
    await probeStatement({ probe: withoutTenant, tx });

    expect(query.mock.calls.map(([text]) => text)).toEqual([
      'SAVEPOINT tenant_isolation_probe',
      "SELECT set_config('role', $1, true)",
      probe.text,
      'ROLLBACK TO SAVEPOINT tenant_isolation_probe',
      'RELEASE SAVEPOINT tenant_isolation_probe',
    ]);
  });

  it('sets an empty tenant, which is how a connection reads after one', async () => {
    await probeStatement({ probe: { ...probe, tenantId: '' }, tx });

    expect(query.mock.calls[2]).toEqual([
      "SELECT set_config('app.tenant_id', $1, true)",
      [''],
    ]);
  });

  it('counts no row when the driver reports no count', async () => {
    query.mockResolvedValue({ rowCount: null, rows: [] });

    await expect(probeStatement({ probe, tx })).resolves.toEqual({
      code: undefined,
      rowCount: 0,
    });
  });

  it('answers the code of a statement the database refused, and still rolls back to the savepoint and releases it', async () => {
    failOn({ failure: pgError('42501'), text: probe.text });

    await expect(probeStatement({ probe, tx })).resolves.toEqual({
      code: '42501',
      rowCount: 0,
    });
    expect(query.mock.calls.slice(-2)).toEqual([
      ['ROLLBACK TO SAVEPOINT tenant_isolation_probe', []],
      ['RELEASE SAVEPOINT tenant_isolation_probe', []],
    ]);
  });

  it('answers the code when the role itself cannot be set', async () => {
    failOn({
      failure: pgError('22023'),
      text: "SELECT set_config('role', $1, true)",
    });

    await expect(probeStatement({ probe, tx })).resolves.toEqual({
      code: '22023',
      rowCount: 0,
    });
  });

  it('rethrows an error that carries no database code, after the rollback and the release', async () => {
    failOn({ failure: new Error('connection terminated'), text: probe.text });

    await expect(probeStatement({ probe, tx })).rejects.toThrow(
      'The database rejected the operation.',
    );
    expect(query.mock.calls.slice(-2).map(([text]) => text)).toEqual([
      'ROLLBACK TO SAVEPOINT tenant_isolation_probe',
      'RELEASE SAVEPOINT tenant_isolation_probe',
    ]);
  });

  it('rethrows an error that is not the database refusing the statement', async () => {
    const failure = new QueryRefusedError({
      message: 'refused before the database',
      reason: 'column-not-allowed',
    });
    failOn({ failure, text: probe.text });

    await expect(probeStatement({ probe, tx })).rejects.toBe(failure);
  });
});
