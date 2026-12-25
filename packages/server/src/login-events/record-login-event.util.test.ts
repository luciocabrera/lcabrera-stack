import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { LoginOutcome } from './login-events.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { recordLoginEvent } from './record-login-event.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

const query = vi.fn();
const TENANT_ID = '0198c0de-0000-7000-8000-0000000000aa';
const INSERT =
  'INSERT INTO "app"."login_events" ("at", "outcome", "user_id", "email", "address", "user_agent") VALUES (statement_timestamp(), $1, $2, $3, $4, $5)';
const event = {
  address: '203.0.113.7',
  email: 'ada@example.org',
  schema: 'app',
  table: 'login_events',
  userAgent: 'Mozilla/5.0',
};

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rowCount: 1, rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
});

describe('recordLoginEvent', () => {
  it.each<{
    readonly outcome: LoginOutcome;
    readonly stored: readonly unknown[];
    readonly userId?: number;
  }>([
    {
      outcome: 'success',
      stored: ['success', 7, 'ada@example.org', '203.0.113.7', 'Mozilla/5.0'],
      userId: 7,
    },
    {
      outcome: 'wrong_password',
      stored: [
        'wrong_password',
        7,
        'ada@example.org',
        '203.0.113.7',
        'Mozilla/5.0',
      ],
      userId: 7,
    },
    {
      outcome: 'unknown_email',
      stored: [
        'unknown_email',
        undefined,
        undefined,
        '203.0.113.7',
        'Mozilla/5.0',
      ],
    },
    {
      outcome: 'rate_limited',
      stored: [
        'rate_limited',
        undefined,
        'ada@example.org',
        '203.0.113.7',
        'Mozilla/5.0',
      ],
    },
  ])(
    'stores a $outcome event with the time set by the database clock',
    async ({ outcome, stored, userId }) => {
      await expect(
        recordLoginEvent({ ...event, outcome, userId }),
      ).resolves.toBeUndefined();
      expect(query.mock.calls).toEqual([[INSERT, stored]]);
    },
  );

  it('names the tenant column only when a tenant is given, in lower case', async () => {
    await recordLoginEvent({
      outcome: 'logout',
      schema: 'app',
      table: 'login_events',
      tenantId: TENANT_ID.toUpperCase(),
      userId: '0198c0de-0000-7000-8000-000000000001',
    });

    expect(query.mock.calls).toEqual([
      [
        'INSERT INTO "app"."login_events" ("at", "outcome", "user_id", "email", "address", "user_agent", "tenant_id") VALUES (statement_timestamp(), $1, $2, $3, $4, $5, $6)',
        [
          'logout',
          '0198c0de-0000-7000-8000-000000000001',
          undefined,
          undefined,
          undefined,
          TENANT_ID,
        ],
      ],
    ]);
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi.fn().mockResolvedValue({ rowCount: 1, rows: [] });

    await recordLoginEvent({
      ...event,
      outcome: 'busy',
      tx: { query: txQuery } as unknown as TransactionClient,
      userAgent: null,
      userId: 7,
    });

    expect(txQuery.mock.calls).toEqual([
      [INSERT, ['busy', 7, 'ada@example.org', '203.0.113.7', null]],
    ]);
    expect(query).not.toHaveBeenCalled();
  });

  it.each([
    {
      args: { outcome: 'signed_in' as LoginOutcome },
      error: new RangeError(
        'outcome must be one of success, wrong_password, unknown_email, disabled, rate_limited, busy, logout.',
      ),
    },
    {
      args: { outcome: 'unknown_email' as const, userId: 7 },
      error: new RangeError('An unknown_email event takes no userId.'),
    },
    {
      args: { outcome: 'disabled' as const, tenantId: 'tenant-a' },
      error: new RangeError('tenantId must be a uuid.'),
    },
    {
      args: { outcome: 'disabled' as const, table: 'Login_Events' },
      error: new Error('Unsafe identifier: "Login_Events"'),
    },
  ])(
    'refuses $error.message before it reaches the database',
    async ({ args, error }) => {
      const recording = recordLoginEvent({ ...event, ...args });

      await expect(recording).rejects.toThrow(error);
      await expect(recording).rejects.toBeInstanceOf(error.constructor);
      expect(query).not.toHaveBeenCalled();
    },
  );

  it('throws a PersistenceError and not the driver error when the database fails', async () => {
    query.mockRejectedValue(
      Object.assign(new Error('relation "login_events" does not exist'), {
        code: '42P01',
      }),
    );

    await expect(
      recordLoginEvent({ ...event, outcome: 'success', userId: 7 }),
    ).rejects.toBeInstanceOf(PersistenceError);
  });
});
