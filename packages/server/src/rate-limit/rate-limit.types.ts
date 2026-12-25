/**
 * The contract between the limiter and the place it keeps its counts. A store does one
 * atomic step, because a separate read and write would let simultaneous attempts through.
 */

export type RateLimitAttempt = {
  /** Any text a visitor can choose. `undefined` is a key of its own, equal to no text. */
  readonly key: string | undefined;
  /** Counted attempts one key may have within the window. */
  readonly limit: number;
  /** The limiter's clock in milliseconds; a store that several processes share uses its own. */
  readonly now: number;
  /** Counted attempts all keys together may have within the window. */
  readonly totalLimit: number | undefined;
  readonly windowMs: number;
};

export type RateLimitCheck = {
  /** Text that names who is limited, passed to `limiter` as it is. */
  readonly key: string | undefined;
  readonly limiter: RateLimiter;
};

export type RateLimitDecision =
  | {
      /** Removes this attempt and no other. The limiter calls it at most once. */
      readonly giveBack: () => Promise<void>;
      readonly isAllowed: true;
    }
  | {
      readonly isAllowed: false;
      readonly retryAfterMs: number;
    };

export type RateLimiter = (args: {
  readonly key: string | undefined;
}) => Promise<RateLimitResult>;

export type RateLimitResult = {
  /** Removes this attempt after a success. Does nothing the second time, or for a refused attempt. */
  readonly giveBack: () => Promise<void>;
  readonly isAllowed: boolean;
  /** Whole seconds, rounded up: at least 1 while refused, 0 when allowed. */
  readonly retryAfterSeconds: number;
};

export type RateLimitStore = {
  /** Counts the attempt if both limits allow it, as one atomic step. A refused attempt is not counted. */
  readonly countIfAllowed: (
    attempt: RateLimitAttempt,
  ) => Promise<RateLimitDecision>;
};
