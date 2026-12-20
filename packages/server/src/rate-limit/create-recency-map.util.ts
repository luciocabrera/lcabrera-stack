/**
 * The order is a linked list because reading the first key of a `Map` steps over the
 * slots of deleted keys, which a flood of new keys would turn into a scan on every call.
 */

import type { LinkedListNode } from './linked-list.util.ts';

import { LinkedList } from './linked-list.util.ts';

type CreateRecencyMapArgs = {
  readonly maxSize: number;
};

type Entry<TKey, TValue> = {
  readonly key: TKey;
  readonly value: TValue;
};

export const createRecencyMap = <TKey, TValue>({
  maxSize,
}: CreateRecencyMapArgs) => {
  const nodes = new Map<TKey, LinkedListNode<Entry<TKey, TValue>>>();
  const order = new LinkedList<Entry<TKey, TValue>>();

  return {
    get: (key: TKey) => nodes.get(key)?.value.value,
    setNewest: ({ key, value }: Entry<TKey, TValue>) => {
      const replaced =
        nodes.get(key) ?? (nodes.size === maxSize ? order.oldest : undefined);
      if (replaced !== undefined) {
        const { key: replacedKey } = replaced.value;
        order.remove(replaced);
        nodes.delete(replacedKey);
      }
      nodes.set(key, order.append({ key, value }));
    },
  };
};
