/**
 * The whole decision runs without an `await`, which is what makes it atomic in one
 * process. Keys are ordered by their last counted attempt, and one limiter has one
 * window, so an expired key is always older than a live one and is dropped before it.
 * A list never holds more attempts than its limit, so it is used up exactly when it is
 * full and its oldest attempt is live. One call therefore looks at one attempt per list.
 */

import type {
  RateLimitAttempt,
  RateLimitDecision,
  RateLimitStore,
} from './rate-limit.types.ts';

import { createRecencyMap } from './create-recency-map.util.ts';
import { LinkedList } from './linked-list.util.ts';
import { toKeyDigest } from './to-key-digest.util.ts';

type CreateMemoryStoreArgs = {
  readonly maxKeys: number;
};

type LimitedList = {
  readonly expiries: LinkedList<number>;
  readonly max: number;
};

export const createMemoryStore = ({
  maxKeys,
}: CreateMemoryStoreArgs): RateLimitStore => {
  const expiriesByKey = createRecencyMap<
    string | undefined,
    LinkedList<number>
  >({
    maxSize: maxKeys,
  });
  const allExpiries = new LinkedList<number>();

  const decide = ({
    key,
    limit,
    now,
    totalLimit,
    windowMs,
  }: RateLimitAttempt): RateLimitDecision => {
    const digest = key === undefined ? undefined : toKeyDigest(key);
    const keyExpiries = expiriesByKey.get(digest) ?? new LinkedList<number>();
    const counts: readonly LimitedList[] = [
      { expiries: keyExpiries, max: limit },
      ...(totalLimit === undefined
        ? []
        : [{ expiries: allExpiries, max: totalLimit }]),
    ];

    const waits: number[] = [];
    for (const { expiries, max } of counts) {
      const { oldest } = expiries;
      if (oldest !== undefined && oldest.value <= now) {
        expiries.remove(oldest);
      } else if (oldest !== undefined && expiries.size === max) {
        waits.push(oldest.value - now);
      }
    }
    if (waits.length === 0) {
      const counted = counts.map(({ expiries }) => ({
        expiries,
        node: expiries.append(now + windowMs),
      }));
      expiriesByKey.setNewest({ key: digest, value: keyExpiries });

      return {
        giveBack: async () => {
          for (const { expiries, node } of counted) {
            expiries.remove(node);
          }
        },
        isAllowed: true,
      };
    }

    return { isAllowed: false, retryAfterMs: Math.max(...waits) };
  };

  return { countIfAllowed: async (attempt) => decide(attempt) };
};
