import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { RateLimitCheck } from '../rate-limit/rate-limit.types.ts';

import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';
import { createRateLimiter } from '../rate-limit/create-rate-limiter.util.ts';
import { fakeTx } from '../testing/fakeTransaction.service.ts';
import { createSession } from './create-session.util.ts';
import { deleteExpiredSessions } from './delete-expired-sessions.util.ts';
import { startLoginSession } from './start-login-session.util.ts';

vi.mock(
  '../db/with-transaction.util.ts',
  () => import('../testing/fakeTransaction.service.ts'),
);
vi.mock('../crypto/is-login-secret-valid.util.ts', () => ({
  isLoginSecretValid: vi.fn(),
}));
vi.mock('./create-session.util.ts', () => ({ createSession: vi.fn() }));
vi.mock('./delete-expired-sessions.util.ts', () => ({
  deleteExpiredSessions: vi.fn(),
}));

const user = { id: 7, secretHash: 'stored' };
const created = { expiresAt: new Date('2031-01-01T00:00:00Z'), token: 'tok' };
const findUser = vi.fn(() => Promise.resolve(user));
const lockUser = vi.fn(() => Promise.resolve(true));

const toChecks = () =>
  ['by-address', 'by-email'].map((key) => ({
    key,
    limiter: createRateLimiter({ limit: 1, now: () => 0, windowMs: 60_000 }),
  }));

const readFree = (checks: readonly RateLimitCheck[]) =>
  Promise.all(
    checks.map(async ({ key, limiter }) => {
      const result = await limiter({ key });
      await result.giveBack();

      return result.isAllowed;
    }),
  );

const logIn = (limits: readonly RateLimitCheck[]) =>
  startLoginSession({
    findUser,
    lifetimeSeconds: 3600,
    limits,
    lockUser,
    schema: 'app',
    scope: 'password',
    secret: 'typed',
    table: 'sessions',
  });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createSession).mockResolvedValue(created);
});

describe('startLoginSession', () => {
  it.each([
    { check: true, free: [true, true], isLocked: true, status: 'started' },
    { check: true, free: [false, false], isLocked: false, status: 'refused' },
    { check: false, free: [false, false], isLocked: true, status: 'refused' },
    {
      check: new LoginQueueFullError(),
      free: [true, true],
      isLocked: true,
      status: 'busy',
    },
  ])(
    'answers $status for a check that answers $check and a lock that answers $isLocked',
    async ({ check, free, isLocked, status }) => {
      vi.mocked(isLoginSecretValid).mockImplementation(() =>
        check instanceof Error ? Promise.reject(check) : Promise.resolve(check),
      );
      lockUser.mockResolvedValue(isLocked);
      const limits = toChecks();

      const result = await logIn(limits);

      expect(result.status).toBe(status);
      expect(await readFree(limits)).toEqual(free);
    },
  );

  it('creates the session inside the lock and answers it with the user', async () => {
    vi.mocked(isLoginSecretValid).mockResolvedValue(true);

    await expect(logIn(toChecks())).resolves.toEqual({
      ...created,
      status: 'started',
      user,
    });
    expect(lockUser).toHaveBeenCalledWith({ tx: fakeTx, user });
    expect(deleteExpiredSessions).toHaveBeenCalledWith({
      schema: 'app',
      table: 'sessions',
    });
    expect(createSession).toHaveBeenCalledWith({
      lifetimeSeconds: 3600,
      schema: 'app',
      scope: 'password',
      table: 'sessions',
      tenantId: undefined,
      tx: fakeTx,
      userId: 7,
    });
  });

  it('answers limited before it looks the user up', async () => {
    const limits = toChecks();
    await limits[1]?.limiter({ key: limits[1].key });

    await expect(logIn(limits)).resolves.toEqual({
      retryAfterSeconds: 60,
      status: 'limited',
    });
    expect(findUser).not.toHaveBeenCalled();
    expect(isLoginSecretValid).not.toHaveBeenCalled();
  });

  it.each([
    { error: RangeError, options: { lifetimeSeconds: 0 } },
    { error: RangeError, options: { scope: '' } },
    { error: RangeError, options: { tenantId: 'not-a-uuid' } },
    { error: Error, options: { table: 'Sessions' } },
  ])(
    'throws a $error.name for $options before any limit counts the attempt',
    async ({ error, options }) => {
      const limits = toChecks();

      await expect(
        startLoginSession({
          findUser,
          lifetimeSeconds: 3600,
          limits,
          lockUser,
          schema: 'app',
          secret: 'typed',
          table: 'sessions',
          ...options,
        }),
      ).rejects.toSatisfy(
        (thrown) => Object.getPrototypeOf(thrown) === error.prototype,
      );
      expect(await readFree(limits)).toEqual([true, true]);
    },
  );
});
