import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { createMemoryStore } from './create-memory-store.util.ts';

const ATTEMPTS = 1000;
const WINDOW_MS = 60_000;
const ARRAY_SCANS = [
  'filter',
  'findIndex',
  'indexOf',
  'shift',
  'splice',
] as const;

const createCountedClock = () => {
  const clock = { reads: 0, time: 0 };
  const now = {
    valueOf: () => {
      clock.reads += 1;
      return clock.time;
    },
  } as unknown as number;
  return { clock, now };
};

const watchArrayScans = () => {
  const spies = ARRAY_SCANS.map((name) => vi.spyOn(Array.prototype, name));
  return () => {
    const scanned = spies.flatMap(
      ({ mock }) => mock.contexts as readonly unknown[][],
    );
    return scanned.reduce((sum, { length }) => sum + length, 0);
  };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createMemoryStore', () => {
  it.each([
    { case: 'one key', limit: ATTEMPTS, totalLimit: undefined },
    { case: 'all keys together', limit: ATTEMPTS * 2, totalLimit: ATTEMPTS },
  ])(
    'looks at a handful of attempts for $case when a used-up window has passed',
    async ({ limit, totalLimit }) => {
      const { clock, now } = createCountedClock();
      const { countIfAllowed } = createMemoryStore({ maxKeys: 10 });
      const attempt = { key: 'a', limit, now, totalLimit, windowMs: WINDOW_MS };
      for (let index = 0; index < ATTEMPTS; index += 1) {
        await countIfAllowed(attempt);
      }

      await expect(countIfAllowed(attempt)).resolves.toMatchObject({
        isAllowed: false,
      });

      clock.time = WINDOW_MS;
      clock.reads = 0;

      await expect(countIfAllowed(attempt)).resolves.toMatchObject({
        isAllowed: true,
      });
      expect(clock.reads).toBeLessThan(10);
    },
  );

  it('gives one attempt out of many back without going through the others', async () => {
    const { countIfAllowed } = createMemoryStore({ maxKeys: 10 });
    const decisions = [];
    for (let index = 0; index < ATTEMPTS; index += 1) {
      decisions.push(
        await countIfAllowed({
          key: 'a',
          limit: ATTEMPTS,
          now: 0,
          totalLimit: ATTEMPTS,
          windowMs: WINDOW_MS,
        }),
      );
    }
    const decision = decisions.at(ATTEMPTS / 2);
    const countScannedElements = watchArrayScans();
    if (decision?.isAllowed) {
      await decision.giveBack();
    }
    const elements = countScannedElements();
    vi.restoreAllMocks();

    expect(decision?.isAllowed).toBe(true);
    expect(elements).toBeLessThan(10);
  });
});
