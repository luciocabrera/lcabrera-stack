import { describe, expect, it } from 'vite-plus/test';

import { readInOrder } from './read-in-order.util.ts';

const trackedReads = (values: readonly string[]) => {
  const tracked = { inFlight: 0, peak: 0, started: [] as string[] };
  const reads = values.map((value) => async () => {
    tracked.started.push(value);
    tracked.inFlight += 1;
    tracked.peak = Math.max(tracked.peak, tracked.inFlight);
    await Promise.resolve();
    tracked.inFlight -= 1;

    return value;
  });

  return { reads, tracked };
};

describe('readInOrder', () => {
  it('starts each read only once the one before it has settled', async () => {
    const { reads, tracked } = trackedReads(['first', 'second', 'third']);

    await readInOrder(reads);

    expect(tracked.started).toStrictEqual(['first', 'second', 'third']);
    expect(tracked.peak).toBe(1);
  });

  it('answers with the results in the order of the reads', async () => {
    const { reads } = trackedReads(['first', 'second', 'third']);

    await expect(readInOrder(reads)).resolves.toStrictEqual([
      'first',
      'second',
      'third',
    ]);
  });

  it('answers an empty list with no reads', async () => {
    await expect(readInOrder([])).resolves.toStrictEqual([]);
  });

  it('stops at the first read that rejects', async () => {
    const failure = new Error('refused');
    const { reads, tracked } = trackedReads(['after']);

    await expect(
      readInOrder([
        async () => {
          throw failure;
        },
        ...reads,
      ]),
    ).rejects.toBe(failure);
    expect(tracked.started).toStrictEqual([]);
  });
});
