import { describe, expect, it } from 'vite-plus/test';

import { createRecencyMap } from './create-recency-map.util.ts';

const ALL = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

type CreateFilledMapArgs = {
  readonly keys: readonly string[];
  readonly maxSize: number;
};

const createFilledMap = ({ keys, maxSize }: CreateFilledMapArgs) => {
  const map = createRecencyMap<string | undefined, string>({ maxSize });
  for (const key of keys) {
    map.setNewest({ key, value: `${key} value` });
  }
  return map;
};

const presentKeys = (map: ReturnType<typeof createFilledMap>) =>
  ALL.filter((key) => map.get(key) !== undefined);

describe('createRecencyMap', () => {
  it('answers the value set for a key, and undefined for an unknown one', () => {
    const map = createFilledMap({ keys: ['a'], maxSize: 2 });

    expect(map.get('a')).toBe('a value');
    expect(map.get('b')).toBeUndefined();
  });

  it('replaces the value of a key it holds without dropping another', () => {
    const map = createFilledMap({ keys: ['a', 'b'], maxSize: 2 });
    map.setNewest({ key: 'b', value: 'new' });

    expect(map.get('a')).toBe('a value');
    expect(map.get('b')).toBe('new');
  });

  it.each([
    { kept: ['b', 'c', 'd'], keys: ['a', 'b', 'c', 'd'] },
    { kept: ['d', 'e', 'f'], keys: ['a', 'b', 'c', 'd', 'e', 'f'] },
    { kept: ['a', 'c', 'd'], keys: ['a', 'b', 'c', 'a', 'd'] },
    { kept: ['b', 'd', 'e'], keys: ['a', 'b', 'c', 'b', 'd', 'e'] },
    { kept: ['c', 'd', 'e'], keys: ['a', 'b', 'c', 'c', 'd', 'e'] },
    { kept: ['a', 'd', 'e'], keys: ['a', 'b', 'c', 'b', 'a', 'd', 'e'] },
    { kept: ['d', 'e', 'f'], keys: ['a', 'b', 'c', 'c', 'd', 'e', 'f'] },
  ])('drops the longest unset key first: $keys', ({ kept, keys }) => {
    expect(presentKeys(createFilledMap({ keys, maxSize: 3 }))).toEqual(kept);
  });

  it('holds one key when that is the maximum', () => {
    expect(
      presentKeys(createFilledMap({ keys: ['a', 'a', 'b', 'c'], maxSize: 1 })),
    ).toEqual(['c']);
  });

  it('holds undefined as a key like any other', () => {
    const map = createFilledMap({ keys: [], maxSize: 1 });
    map.setNewest({ key: undefined, value: 'nothing' });

    expect(map.get(undefined)).toBe('nothing');
    expect(map.get('undefined')).toBeUndefined();

    map.setNewest({ key: 'a', value: 'a value' });

    expect(map.get(undefined)).toBeUndefined();
  });
});
