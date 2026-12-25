import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { RateLimitCheck } from '../rate-limit/rate-limit.types.ts';
import type { LoginUser } from './sessions.types.ts';

import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';
import { fakeTx } from '../testing/fakeTransaction.service.ts';
import {
  createOneAttemptLimits,
  readFreeLimits,
} from '../testing/oneAttemptLimits.service.ts';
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
const findUser = vi.fn<() => Promise<LoginUser | undefined>>(() =>
  Promise.resolve(user),
);
const lockUser = vi.fn(() => Promise.resolve(true));

const toChecks = () => createOneAttemptLimits({ windowsMs: [60_000, 120_000] });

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
    {
      check: true,
      found: user,
      free: [true, true],
      isLocked: true,
      status: 'started',
    },
    {
      check: true,
      found: user,
      free: [false, false],
      isLocked: false,
      status: 'refused',
    },
    {
      check: false,
      found: user,
      free: [false, false],
      isLocked: true,
      status: 'refused',
    },
    {
      check: true,
      found: undefined,
      free: [false, false],
      isLocked: true,
      status: 'refused',
    },
    {
      check: new LoginQueueFullError(),
      found: user,
      free: [true, true],
      isLocked: true,
      status: 'busy',
    },
  ])(
    'answers $status with user $found.id for a check that answers $check and a lock that answers $isLocked',
    async ({ check, found, free, isLocked, status }) => {
      vi.mocked(isLoginSecretValid).mockImplementation(() =>
        check instanceof Error ? Promise.reject(check) : Promise.resolve(check),
      );
      findUser.mockResolvedValueOnce(found);
      lockUser.mockResolvedValue(isLocked);
      const limits = toChecks();

      const result = await logIn(limits);

      expect(result).toEqual(expect.objectContaining({ status, user: found }));
      expect(await readFreeLimits(limits)).toEqual(free);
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
      retryAfterSeconds: 120,
      status: 'limited',
    });
    expect(findUser).not.toHaveBeenCalled();
    expect(isLoginSecretValid).not.toHaveBeenCalled();
  });

  it.each([
    {
      error: RangeError,
      message: `lifetimeSeconds must be a whole number from 1 to ${String(Number.MAX_SAFE_INTEGER)}.`,
      options: { lifetimeSeconds: 0 },
    },
    {
      error: RangeError,
      message: 'scope must not be empty.',
      options: { scope: '' },
    },
    {
      error: RangeError,
      message: 'tenantId must be a uuid.',
      options: { tenantId: 'not-a-uuid' },
    },
    {
      error: Error,
      message: 'Unsafe identifier: "Sessions"',
      options: { table: 'Sessions' },
    },
  ])(
    'throws a $error.name for $options before any limit counts the attempt',
    async ({ error, message, options }) => {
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
        (thrown) =>
          Object.getPrototypeOf(thrown) === error.prototype &&
          thrown instanceof Error &&
          thrown.message === message,
      );
      expect(await readFreeLimits(limits)).toEqual([true, true]);
    },
  );
});
