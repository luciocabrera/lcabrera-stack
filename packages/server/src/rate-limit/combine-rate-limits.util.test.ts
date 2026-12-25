import { describe, expect, it, vi } from 'vite-plus/test';

import type { RateLimiter } from './rate-limit.types.ts';

import {
  createOneAttemptLimits,
  readFreeLimits,
} from '../testing/oneAttemptLimits.service.ts';
import { combineRateLimits } from './combine-rate-limits.util.ts';

const setUp = () => {
  const checks = createOneAttemptLimits({
    windowsMs: [60_000, 120_000],
  }).map(({ key, limiter }) => ({ key, limiter: vi.fn<RateLimiter>(limiter) }));
  const readFree = () => readFreeLimits(checks);
  const readCalls = () =>
    checks.map(({ limiter }) => limiter.mock.calls.length);
  const fill = async (indexes: readonly number[]) => {
    for (const index of indexes) {
      const check = checks[index];
      await check?.limiter({ key: check.key });
    }
    for (const { limiter } of checks) {
      limiter.mockClear();
    }
  };

  return { checks, fill, readCalls, readFree };
};

describe('combineRateLimits', () => {
  it('counts an allowed attempt against every limit once', async () => {
    const { checks, readCalls, readFree } = setUp();

    const result = await combineRateLimits({ checks });

    expect(result).toMatchObject({ isAllowed: true, retryAfterSeconds: 0 });
    expect(readCalls()).toEqual([1, 1]);
    expect(await readFree()).toEqual([false, false]);
  });

  it('gives the attempt back to every limit with one call, and once only', async () => {
    const { checks, readFree } = setUp();
    const result = await combineRateLimits({ checks });

    await result.giveBack();
    await result.giveBack();

    expect(await readFree()).toEqual([true, true]);
  });

  it.each([
    { calls: [1, 0], filled: [0], free: [false, true], retryAfterSeconds: 60 },
    { calls: [1, 1], filled: [1], free: [true, false], retryAfterSeconds: 120 },
    {
      calls: [1, 0],
      filled: [0, 1],
      free: [false, false],
      retryAfterSeconds: 60,
    },
  ])(
    'refuses with the wait of the first limit used up of $filled and counts the attempt against none',
    async ({ calls, filled, free, retryAfterSeconds }) => {
      const { checks, fill, readCalls, readFree } = setUp();
      await fill(filled);

      const result = await combineRateLimits({ checks });

      expect(result).toMatchObject({ isAllowed: false, retryAfterSeconds });
      expect(readCalls()).toEqual(calls);
      expect(await readFree()).toEqual(free);
    },
  );

  it('allows an attempt that names no limit', async () => {
    const result = await combineRateLimits({ checks: [] });

    expect(result).toMatchObject({ isAllowed: true, retryAfterSeconds: 0 });
    await expect(result.giveBack()).resolves.toBeUndefined();
  });
});
