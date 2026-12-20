/**
 * The order is a linked list because reading the first key of a `Map` steps over the
 * slots of deleted keys, which a flood of new keys would turn into a scan on every call.
 */

type CreateRecencyMapArgs = {
  readonly maxSize: number;
};

type Entry<TKey, TValue> = {
  readonly key: TKey;
  newer: Entry<TKey, TValue> | undefined;
  older: Entry<TKey, TValue> | undefined;
  readonly value: TValue;
};

type SetNewestArgs<TKey, TValue> = {
  readonly key: TKey;
  readonly value: TValue;
};

export const createRecencyMap = <TKey, TValue>({
  maxSize,
}: CreateRecencyMapArgs) => {
  const entries = new Map<TKey, Entry<TKey, TValue>>();
  const ends: {
    newest: Entry<TKey, TValue> | undefined;
    oldest: Entry<TKey, TValue> | undefined;
  } = { newest: undefined, oldest: undefined };

  const remove = ({ key, newer, older }: Entry<TKey, TValue>) => {
    entries.delete(key);
    if (older === undefined) {
      ends.oldest = newer;
    } else {
      older.newer = newer;
    }
    if (newer === undefined) {
      ends.newest = older;
    } else {
      newer.older = older;
    }
  };

  const append = ({ key, value }: SetNewestArgs<TKey, TValue>) => {
    const entry = { key, newer: undefined, older: ends.newest, value };
    entries.set(key, entry);
    if (ends.newest === undefined) {
      ends.oldest = entry;
    } else {
      ends.newest.newer = entry;
    }
    ends.newest = entry;
  };

  return {
    get: (key: TKey) => entries.get(key)?.value,
    setNewest: ({ key, value }: SetNewestArgs<TKey, TValue>) => {
      const replaced =
        entries.get(key) ??
        (entries.size === maxSize ? ends.oldest : undefined);
      if (replaced !== undefined) {
        remove(replaced);
      }
      append({ key, value });
    },
  };
};
