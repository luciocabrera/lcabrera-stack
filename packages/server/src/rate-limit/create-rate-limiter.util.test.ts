import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { RateLimitAttempt, RateLimitStore } from './rate-limit.types.ts';

import { createRateLimiter } from './create-rate-limiter.util.ts';

const WINDOW_MS = 60_000;

type CountAllowedArgs = {
  readonly key: string | undefined;
  readonly times: number;
};

type Options = Partial<Parameters<typeof createRateLimiter>[0]>;

const setUp = (options: Options = {}) => {
  const clock = { now: 1000.5 };
  const limitAttempt = createRateLimiter({
    limit: 2,
    now: () => clock.now,
    windowMs: WINDOW_MS,
    ...options,
  });
  const countAllowed = async ({ key, times }: CountAllowedArgs) => {
    const results = await Promise.all(
      Array.from({ length: times }, () => limitAttempt({ key })),
    );
    return results.filter(({ isAllowed }) => isAllowed).length;
  };
  return { clock, countAllowed, limitAttempt };
};

const emitWarning = vi.spyOn(process, 'emitWarning');

beforeEach(() => {
  emitWarning.mockReset().mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createRateLimiter', () => {
  it('allows up to the limit and says how long to wait after that', async () => {
    const { clock, limitAttempt } = setUp();

    await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
      isAllowed: true,
      retryAfterSeconds: 0,
    });

    clock.now += 10_000;

    await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
      isAllowed: true,
    });

    clock.now += 100;

    await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
      isAllowed: false,
      retryAfterSeconds: 50,
    });
  });

  it('never lets two simultaneous attempts both take the last place', async () => {
    const { countAllowed } = setUp({ limit: 3 });

    await expect(countAllowed({ key: 'a', times: 2 })).resolves.toBe(2);
    await expect(countAllowed({ key: 'a', times: 2 })).resolves.toBe(1);
    await expect(countAllowed({ key: 'a', times: 50 })).resolves.toBe(0);
  });

  it('counts an attempt until the window has passed and not a moment longer', async () => {
    const { clock, limitAttempt } = setUp({ limit: 1 });
    const start = clock.now;
    await limitAttempt({ key: 'a' });
    clock.now = start + WINDOW_MS - 0.25;

    await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
      isAllowed: false,
      retryAfterSeconds: 1,
    });

    clock.now = start + WINDOW_MS;

    await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
      isAllowed: true,
    });
  });

  it('forgets every attempt long after the window', async () => {
    const { clock, countAllowed } = setUp({ totalLimit: 2 });
    await countAllowed({ key: 'a', times: 2 });
    clock.now += WINDOW_MS * 3;

    await expect(countAllowed({ key: 'a', times: 3 })).resolves.toBe(2);
  });

  it('slides: each attempt frees its place at its own time', async () => {
    const { clock, countAllowed } = setUp({ limit: 3 });
    await countAllowed({ key: 'a', times: 2 });
    clock.now += WINDOW_MS / 2;
    await countAllowed({ key: 'a', times: 1 });
    clock.now += WINDOW_MS / 2;

    await expect(countAllowed({ key: 'a', times: 5 })).resolves.toBe(2);
  });

  it('does not count a refused attempt', async () => {
    const { clock, countAllowed } = setUp();
    await countAllowed({ key: 'a', times: 2 });
    clock.now += WINDOW_MS / 2;
    await countAllowed({ key: 'a', times: 20 });
    clock.now += WINDOW_MS / 2;

    await expect(countAllowed({ key: 'a', times: 3 })).resolves.toBe(2);
  });

  it('counts each key on its own, whatever its text', async () => {
    const { countAllowed } = setUp();
    const keys = [
      '',
      'undefined',
      'null',
      '__proto__',
      'constructor',
      'toString',
      'x'.repeat(1_000_000),
      `${'x'.repeat(1_000_000)}y`,
    ];

    for (const key of keys) {
      await expect(countAllowed({ key, times: 3 })).resolves.toBe(2);
    }
  });

  it('shares nothing between two limiters', async () => {
    const first = setUp();
    const second = setUp();
    await first.countAllowed({ key: 'a', times: 2 });

    await expect(second.countAllowed({ key: 'a', times: 2 })).resolves.toBe(2);
  });

  describe('giveBack', () => {
    it('frees exactly one place, once', async () => {
      const { countAllowed, limitAttempt } = setUp({ limit: 3 });
      await countAllowed({ key: 'a', times: 2 });
      const { giveBack } = await limitAttempt({ key: 'a' });
      await Promise.all([giveBack(), giveBack()]);
      await giveBack();

      await expect(countAllowed({ key: 'a', times: 5 })).resolves.toBe(1);
    });

    it('removes its own attempt and leaves an older one to expire', async () => {
      const { clock, countAllowed, limitAttempt } = setUp();
      await countAllowed({ key: 'a', times: 1 });
      clock.now += WINDOW_MS / 2;
      const { giveBack } = await limitAttempt({ key: 'a' });
      await giveBack();
      await countAllowed({ key: 'a', times: 1 });

      const { retryAfterSeconds } = await limitAttempt({ key: 'a' });

      expect(retryAfterSeconds).toBe(WINDOW_MS / 2 / 1000);
    });

    it('does nothing for a refused attempt', async () => {
      const { countAllowed, limitAttempt } = setUp();
      await countAllowed({ key: 'a', times: 2 });
      const { giveBack } = await limitAttempt({ key: 'a' });

      await expect(giveBack()).resolves.toBeUndefined();
      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(0);
    });

    it('does nothing once the attempt has expired', async () => {
      const { clock, countAllowed, limitAttempt } = setUp();
      const { giveBack } = await limitAttempt({ key: 'a' });
      clock.now += WINDOW_MS;
      await countAllowed({ key: 'a', times: 2 });
      await giveBack();

      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(0);
    });

    it('does nothing once a full store dropped the key', async () => {
      const { countAllowed, limitAttempt } = setUp({ maxKeys: 1 });
      const { giveBack } = await limitAttempt({ key: 'a' });
      await countAllowed({ key: 'b', times: 1 });
      await countAllowed({ key: 'a', times: 2 });
      await giveBack();

      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(0);
    });
  });

  describe('a full store', () => {
    it('drops the key whose last counted attempt is the oldest', async () => {
      const { clock, countAllowed } = setUp({ maxKeys: 2 });
      await countAllowed({ key: 'a', times: 1 });
      clock.now += 1;
      await countAllowed({ key: 'b', times: 2 });
      clock.now += 1;
      await countAllowed({ key: 'a', times: 1 });
      clock.now += 1;
      await countAllowed({ key: 'c', times: 1 });

      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(0);
      await expect(countAllowed({ key: 'c', times: 2 })).resolves.toBe(1);
      await expect(countAllowed({ key: 'b', times: 3 })).resolves.toBe(2);
    });

    it('drops an expired key before a live one', async () => {
      const { clock, countAllowed } = setUp({ maxKeys: 2 });
      await countAllowed({ key: 'expired', times: 2 });
      clock.now += WINDOW_MS - 1;
      await countAllowed({ key: 'live', times: 2 });
      clock.now += 1;
      await countAllowed({ key: 'new', times: 1 });

      await expect(countAllowed({ key: 'live', times: 1 })).resolves.toBe(0);
    });

    it('does not let a refused attempt renew its key', async () => {
      const { countAllowed } = setUp({ limit: 1, maxKeys: 2 });
      await countAllowed({ key: 'a', times: 1 });
      await countAllowed({ key: 'b', times: 1 });
      await countAllowed({ key: 'a', times: 1 });
      await countAllowed({ key: 'c', times: 1 });

      await expect(countAllowed({ key: 'b', times: 1 })).resolves.toBe(0);
      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(1);
    });

    it('does not let a refused attempt drop another key', async () => {
      const { countAllowed, limitAttempt } = setUp({
        limit: 1,
        maxKeys: 2,
        totalLimit: 2,
      });
      await countAllowed({ key: 'a', times: 1 });
      const { giveBack } = await limitAttempt({ key: 'b' });
      await countAllowed({ key: 'c', times: 1 });
      await giveBack();

      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(0);
      await expect(countAllowed({ key: 'b', times: 1 })).resolves.toBe(1);
    });

    it('always lets a new key in', async () => {
      const { countAllowed } = setUp({ maxKeys: 1 });

      await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(1);
      await expect(countAllowed({ key: 'b', times: 1 })).resolves.toBe(1);
      await expect(countAllowed({ key: 'c', times: 1 })).resolves.toBe(1);
    });

    it('holds a hundred thousand keys unless told otherwise', async () => {
      const { countAllowed, limitAttempt } = setUp({ limit: 1 });
      for (let index = 0; index < 100_000; index += 1) {
        await limitAttempt({ key: String(index) });
      }

      await expect(countAllowed({ key: '0', times: 1 })).resolves.toBe(0);

      await countAllowed({ key: 'one more', times: 1 });

      await expect(countAllowed({ key: '1', times: 1 })).resolves.toBe(0);
      await expect(countAllowed({ key: '0', times: 1 })).resolves.toBe(1);
    });
  });

  describe('totalLimit', () => {
    it('limits all keys together in the same step', async () => {
      const { limitAttempt } = setUp({ totalLimit: 3 });
      const results = await Promise.all(
        ['a', 'b', 'c', 'd', 'e'].map((key) => limitAttempt({ key })),
      );

      expect(results.map(({ isAllowed }) => isAllowed)).toEqual([
        true,
        true,
        true,
        false,
        false,
      ]);
    });

    it('takes no total place when the key is refused', async () => {
      const { countAllowed } = setUp({ totalLimit: 3 });
      await countAllowed({ key: 'a', times: 10 });

      await expect(countAllowed({ key: 'b', times: 2 })).resolves.toBe(1);
    });

    it('takes no key place when the total is used up', async () => {
      const { clock, countAllowed, limitAttempt } = setUp({ totalLimit: 2 });
      await countAllowed({ key: 'a', times: 1 });
      clock.now += 10_000;
      const { giveBack } = await limitAttempt({ key: 'a' });
      await countAllowed({ key: 'b', times: 5 });
      await giveBack();
      clock.now += WINDOW_MS - 10_000;

      await expect(countAllowed({ key: 'b', times: 3 })).resolves.toBe(2);
    });

    it('waits for whichever limit frees a place last', async () => {
      const { clock, countAllowed, limitAttempt } = setUp({
        limit: 1,
        totalLimit: 2,
      });
      await countAllowed({ key: 'a', times: 1 });
      clock.now += 10_000;
      await countAllowed({ key: 'b', times: 1 });
      clock.now += 10_000;

      const ofOld = await limitAttempt({ key: 'a' });
      const ofRecent = await limitAttempt({ key: 'b' });
      const ofNew = await limitAttempt({ key: 'c' });

      expect(ofOld.retryAfterSeconds).toBe(40);
      expect(ofRecent.retryAfterSeconds).toBe(50);
      expect(ofNew.retryAfterSeconds).toBe(40);
    });

    it('gives both places back', async () => {
      const { countAllowed, limitAttempt } = setUp({ limit: 1, totalLimit: 1 });
      const { giveBack } = await limitAttempt({ key: 'a' });
      await giveBack();

      await expect(countAllowed({ key: 'a', times: 2 })).resolves.toBe(1);
      await expect(countAllowed({ key: 'b', times: 1 })).resolves.toBe(0);
    });

    it('still counts and gives back the attempt of a dropped key', async () => {
      const { countAllowed, limitAttempt } = setUp({
        limit: 1,
        maxKeys: 1,
        totalLimit: 2,
      });
      const { giveBack } = await limitAttempt({ key: 'a' });
      await countAllowed({ key: 'b', times: 1 });

      await expect(countAllowed({ key: 'c', times: 1 })).resolves.toBe(0);

      await giveBack();

      await expect(countAllowed({ key: 'c', times: 1 })).resolves.toBe(1);
    });
  });

  describe('an undefined key', () => {
    it('shares one count that no text reaches', async () => {
      const { countAllowed } = setUp();

      await expect(countAllowed({ key: undefined, times: 3 })).resolves.toBe(2);
      await expect(countAllowed({ key: 'undefined', times: 1 })).resolves.toBe(
        1,
      );
      await expect(countAllowed({ key: '', times: 1 })).resolves.toBe(1);
    });

    it('warns once, with a code', async () => {
      const { countAllowed } = setUp();
      await countAllowed({ key: undefined, times: 3 });

      expect(emitWarning.mock.calls).toEqual([
        [
          'A rate limiter was called without a key. All such attempts share one count.',
          {
            code: 'LCABRERA_SERVER_RATE_LIMIT_NO_KEY',
            detail:
              'If the key is a client address, check the proxy and trustedProxies.',
          },
        ],
      ]);
    });

    it('says nothing about a key that is there', async () => {
      const { countAllowed } = setUp();
      await countAllowed({ key: 'visitor@example.com', times: 3 });

      expect(emitWarning).not.toHaveBeenCalled();
    });
  });

  describe('a store of your own', () => {
    it('gets the whole question and decides', async () => {
      const giveBack = vi.fn(async () => {});
      const asked: RateLimitAttempt[] = [];
      const store: RateLimitStore = {
        countIfAllowed: async (attempt) => {
          asked.push(attempt);
          return { giveBack, isAllowed: true };
        },
      };
      const { limitAttempt } = setUp({ store, totalLimit: 9 });
      const result = await limitAttempt({ key: 'a' });
      await result.giveBack();
      await result.giveBack();

      expect(asked).toEqual([
        {
          key: 'a',
          limit: 2,
          now: 1000.5,
          totalLimit: 9,
          windowMs: WINDOW_MS,
        },
      ]);
      expect(giveBack).toHaveBeenCalledOnce();
    });

    it.each([
      { retryAfterMs: 0, seconds: 1 },
      { retryAfterMs: 1000, seconds: 1 },
      { retryAfterMs: 1001, seconds: 2 },
    ])(
      'never answers 0 seconds for a refusal ($retryAfterMs ms)',
      async ({ retryAfterMs, seconds }) => {
        const { limitAttempt } = setUp({
          store: {
            countIfAllowed: async () => ({ isAllowed: false, retryAfterMs }),
          },
        });

        await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
          isAllowed: false,
          retryAfterSeconds: seconds,
        });
      },
    );

    it('may be an object whose method reads its own state', async () => {
      class WaitingStore implements RateLimitStore {
        private readonly waitMs = 5000;

        public async countIfAllowed() {
          return { isAllowed: false as const, retryAfterMs: this.waitMs };
        }
      }
      const { limitAttempt } = setUp({ store: new WaitingStore() });

      await expect(limitAttempt({ key: 'a' })).resolves.toMatchObject({
        retryAfterSeconds: 5,
      });
    });

    it('passes its failure on instead of allowing the attempt', async () => {
      const { limitAttempt } = setUp({
        store: {
          countIfAllowed: async () => {
            throw new Error('store is down');
          },
        },
      });

      await expect(limitAttempt({ key: 'a' })).rejects.toThrow('store is down');
    });
  });

  it('reads a running clock when given none', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const { countAllowed } = setUp({ now: undefined });
    await countAllowed({ key: 'a', times: 2 });
    vi.advanceTimersByTime(WINDOW_MS - 1);

    await expect(countAllowed({ key: 'a', times: 1 })).resolves.toBe(0);

    vi.advanceTimersByTime(1);

    await expect(countAllowed({ key: 'a', times: 3 })).resolves.toBe(2);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    'rejects when the clock answers %s, and counts nothing',
    async (reading) => {
      const { clock, countAllowed, limitAttempt } = setUp();
      const { now } = clock;
      clock.now = reading;

      await expect(limitAttempt({ key: 'a' })).rejects.toThrow(
        new TypeError('now must return a finite number of milliseconds.'),
      );

      clock.now = now;

      await expect(countAllowed({ key: 'a', times: 3 })).resolves.toBe(2);
    },
  );

  it.each([
    { name: 'limit', options: { limit: 0 } },
    { name: 'limit', options: { limit: 1.5 } },
    { name: 'windowMs', options: { windowMs: 0 } },
    { name: 'windowMs', options: { windowMs: Number.NaN } },
    { name: 'totalLimit', options: { totalLimit: 0 } },
    { name: 'maxKeys', options: { maxKeys: 0 } },
    { name: 'maxKeys', options: { maxKeys: 1_000_001 } },
  ])('throws at creation for $options', ({ name, options }) => {
    expect(() => setUp(options)).toThrow(
      `${name} must be a whole number from 1 to`,
    );
  });

  it('accepts a store of up to a million keys', () => {
    expect(() => setUp({ maxKeys: 1_000_000 })).not.toThrow();
  });
});
