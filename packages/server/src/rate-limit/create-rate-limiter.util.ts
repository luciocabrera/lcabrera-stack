import type { RateLimitResult, RateLimitStore } from './rate-limit.types.ts';

import { assertWholeNumber } from './assert-whole-number.util.ts';
import { createMemoryStore } from './create-memory-store.util.ts';
import { DEFAULT_MAX_KEYS, MAX_KEYS_CEILING } from './rate-limit.constants.ts';

type CreateRateLimiterArgs = {
  /** Counted attempts one key may have within the window. */
  readonly limit: number;
  /** Keys the memory store holds before it drops the oldest. From 1 to 1000000, default 100000; unused with `store`. */
  readonly maxKeys?: number;
  /** Finite milliseconds on a clock that never runs backwards. Defaults to the process's monotonic clock. */
  readonly now?: () => number;
  /** Where the counts are kept, one store per limiter. Defaults to this process's memory. */
  readonly store?: RateLimitStore;
  /** Counted attempts all keys together may have within the window. Not for logins. */
  readonly totalLimit?: number;
  readonly windowMs: number;
};

type LimitAttemptArgs = {
  /** Text that names who is limited. Every `undefined` shares one count. */
  readonly key: string | undefined;
};

const doNothing = () => Promise.resolve();

export const createRateLimiter = ({
  limit,
  maxKeys = DEFAULT_MAX_KEYS,
  now = () => performance.now(),
  store,
  totalLimit,
  windowMs,
}: CreateRateLimiterArgs) => {
  assertWholeNumber({ name: 'limit', value: limit });
  assertWholeNumber({ name: 'windowMs', value: windowMs });
  assertWholeNumber({ max: MAX_KEYS_CEILING, name: 'maxKeys', value: maxKeys });
  if (totalLimit !== undefined) {
    assertWholeNumber({ name: 'totalLimit', value: totalLimit });
  }

  const counts = store ?? createMemoryStore({ maxKeys });
  const undefinedKey = { isReported: false };

  return async ({ key }: LimitAttemptArgs): Promise<RateLimitResult> => {
    if (key === undefined && !undefinedKey.isReported) {
      undefinedKey.isReported = true;
      process.emitWarning(
        'A rate limiter was called without a key. All such attempts share one count.',
        {
          code: 'LCABRERA_SERVER_RATE_LIMIT_NO_KEY',
          detail:
            'If the key is a client address, check the proxy and trustedProxies.',
        },
      );
    }

    const calledAt = now();
    if (!Number.isFinite(calledAt)) {
      throw new TypeError('now must return a finite number of milliseconds.');
    }

    const decision = await counts.countIfAllowed({
      key,
      limit,
      now: calledAt,
      totalLimit,
      windowMs,
    });
    if (!decision.isAllowed) {
      return {
        giveBack: doNothing,
        isAllowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(decision.retryAfterMs / 1000)),
      };
    }

    const givenBack: { done: Promise<void> | undefined } = { done: undefined };
    return {
      giveBack: () => {
        givenBack.done ??= decision.giveBack();
        return givenBack.done;
      },
      isAllowed: true,
      retryAfterSeconds: 0,
    };
  };
};
