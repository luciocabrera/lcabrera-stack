import { describe, expect, it, vi } from 'vite-plus/test';

import { memoizeByKey } from './memoize-by-key.util';

const createCounter = () => {
  const create = vi.fn((value: number) => ({ value }));

  return {
    create,
    read: memoizeByKey({ create, toKey: String }),
  };
};

const readMany = ({
  count,
  read,
}: {
  readonly count: number;
  readonly read: (value: number) => unknown;
}) => {
  for (let value = 1; value <= count; value += 1) read(value);
};

describe('memoizeByKey', () => {
  it('creates one value per key', () => {
    const { create, read } = createCounter();

    expect(read(1)).toBe(read(1));
    expect(read(2)).toStrictEqual({ value: 2 });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('keeps 200 values and starts again with the next one', () => {
    const { create, read } = createCounter();

    readMany({ count: 200, read });
    read(1);
    expect(create).toHaveBeenCalledTimes(200);

    read(201);
    read(201);
    expect(create).toHaveBeenCalledTimes(201);

    read(1);
    expect(create).toHaveBeenCalledTimes(202);
  });

  it('caches nothing when creating throws', () => {
    const create = vi.fn(() => {
      throw new RangeError('no such value');
    });
    const read = memoizeByKey({ create, toKey: String });

    expect(() => read(1)).toThrow('no such value');
    expect(() => read(1)).toThrow('no such value');
    expect(create).toHaveBeenCalledTimes(2);
  });
});
