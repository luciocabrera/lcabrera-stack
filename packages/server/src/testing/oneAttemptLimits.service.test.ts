import { describe, expect, it } from 'vite-plus/test';

import {
  createOneAttemptLimits,
  readFreeLimits,
} from './oneAttemptLimits.service.ts';

describe('readFreeLimits', () => {
  it('answers the same on a second read, so reading uses up no limit', async () => {
    const checks = createOneAttemptLimits({ windowsMs: [60_000, 120_000] });

    expect(await readFreeLimits(checks)).toEqual([true, true]);
    expect(await readFreeLimits(checks)).toEqual([true, true]);
  });

  it('answers a limit used up as not free, and leaves the others free', async () => {
    const checks = createOneAttemptLimits({ windowsMs: [60_000, 120_000] });
    const [used] = checks;
    await used?.limiter({ key: used.key });

    expect(await readFreeLimits(checks)).toEqual([false, true]);
  });
});
