import { describe, expect, it } from 'vite-plus/test';

import type { LinkedListNode } from './linked-list.util.ts';

import { LinkedList } from './linked-list.util.ts';

const createFilledList = () => {
  const list = new LinkedList<string>();
  const nodes = ['a', 'b', 'c', 'd', 'e'].map((value) => list.append(value));
  return { list, nodes };
};

const readOldestFirst = (list: LinkedList<string>) => {
  const values: string[] = [];
  let node = list.oldest;
  while (node !== undefined) {
    values.push(node.value);
    node = node.newer;
  }
  return values;
};

const readNewestFirst = (list: LinkedList<string>) => {
  const values: string[] = [];
  let node = list.newest;
  while (node !== undefined) {
    values.push(node.value);
    node = node.older;
  }
  return values;
};

const refuseToBeRead = (node: LinkedListNode<string> | undefined) => {
  const refuse = {
    get: () => {
      throw new Error('a far node was read');
    },
  };
  Object.defineProperties(node, { newer: refuse, older: refuse });
};

describe('LinkedList', () => {
  it('starts empty', () => {
    const list = new LinkedList<string>();

    expect(list).toMatchObject({
      newest: undefined,
      oldest: undefined,
      size: 0,
    });
  });

  it('keeps the order in which values were added, in both directions', () => {
    const { list } = createFilledList();

    expect(readOldestFirst(list)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(readNewestFirst(list)).toEqual(['e', 'd', 'c', 'b', 'a']);
    expect(list.size).toBe(5);
  });

  it.each([
    { left: ['b', 'c', 'd', 'e'], removed: [0] },
    { left: ['a', 'b', 'd', 'e'], removed: [2] },
    { left: ['a', 'b', 'c', 'd'], removed: [4] },
    { left: ['b', 'd'], removed: [0, 4, 2] },
    { left: [], removed: [1, 0, 4, 2, 3] },
  ])('removes the nodes at $removed', ({ left, removed }) => {
    const { list, nodes } = createFilledList();
    for (const index of removed) {
      const node = nodes[index];
      if (node !== undefined) {
        list.remove(node);
      }
    }

    expect(readOldestFirst(list)).toEqual(left);
    expect(readNewestFirst(list)).toEqual(left.toReversed());
    expect(list.size).toBe(left.length);
  });

  it.each([0, 2, 4])(
    'does nothing when the node at %i is removed again',
    (index) => {
      const { list, nodes } = createFilledList();
      const [node] = nodes.slice(index);
      const left = ['a', 'b', 'c', 'd', 'e'].toSpliced(index, 1);
      if (node !== undefined) {
        list.remove(node);
        list.remove(node);
      }

      expect(readOldestFirst(list)).toEqual(left);
      expect(readNewestFirst(list)).toEqual(left.toReversed());
      expect(list.size).toBe(4);
    },
  );

  it('takes new values after it was emptied', () => {
    const list = new LinkedList<string>();
    list.remove(list.append('a'));
    list.append('b');

    expect(readOldestFirst(list)).toEqual(['b']);
    expect(readNewestFirst(list)).toEqual(['b']);
  });

  it('reads only the neighbours of the node it removes', () => {
    const { list, nodes } = createFilledList();
    refuseToBeRead(nodes[0]);
    refuseToBeRead(nodes[4]);
    const middle = nodes[2];

    expect(() => {
      if (middle !== undefined) {
        list.remove(middle);
      }
    }).not.toThrow();
    expect(list.size).toBe(4);
  });
});
