/**
 * The whole decision runs without an `await`, which is what makes it atomic in one
 * process. Keys are ordered by their last counted attempt, and one limiter has one
 * window, so an expired key is always older than a live one and is dropped before it.
 */

import type {
  RateLimitAttempt,
  RateLimitDecision,
  RateLimitStore,
} from './rate-limit.types.ts';

import { createRecencyMap } from './create-recency-map.util.ts';
import { toKeyDigest } from './to-key-digest.util.ts';

type CountedAttempt = {
  readonly expiresAt: number;
};

type CreateMemoryStoreArgs = {
  readonly maxKeys: number;
};

export const createMemoryStore = ({
  maxKeys,
}: CreateMemoryStoreArgs): RateLimitStore => {
  const attemptsByKey = createRecencyMap<string | undefined, CountedAttempt[]>({
    maxSize: maxKeys,
  });
  const allAttempts: CountedAttempt[] = [];

  const decide = ({
    key,
    limit,
    now,
    totalLimit,
    windowMs,
  }: RateLimitAttempt): RateLimitDecision => {
    const digest = key === undefined ? undefined : toKeyDigest(key);
    const keyAttempts = attemptsByKey.get(digest) ?? [];
    const counts = [
      { attempts: keyAttempts, max: limit },
      ...(totalLimit === undefined
        ? []
        : [{ attempts: allAttempts, max: totalLimit }]),
    ];

    const waits = counts.flatMap(({ attempts, max }) => {
      while (attempts[0] !== undefined && attempts[0].expiresAt <= now) {
        attempts.shift();
      }
      const lastPlace = attempts.at(-max);
      return lastPlace === undefined ? [] : [lastPlace.expiresAt - now];
    });
    if (waits.length === 0) {
      const counted = { expiresAt: now + windowMs };
      for (const { attempts } of counts) {
        attempts.push(counted);
      }
      attemptsByKey.setNewest({ key: digest, value: keyAttempts });

      return {
        giveBack: async () => {
          for (const { attempts } of counts) {
            const index = attempts.indexOf(counted);
            if (index !== -1) {
              attempts.splice(index, 1);
            }
          }
        },
        isAllowed: true,
      };
    }

    return { isAllowed: false, retryAfterMs: Math.max(...waits) };
  };

  return { countIfAllowed: async (attempt) => decide(attempt) };
};
