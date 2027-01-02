import { describe, expect, it } from 'vite-plus/test';

import type { DraggableMove } from '../DraggableList.types';

import { moveItem } from './moveItem.util';

const items = [
  { content: 'a1', groupId: 'a', id: 'a1' },
  { content: 'a2', groupId: 'a', id: 'a2' },
  { content: 'b', id: 'b' },
  { content: 'fixed', id: 'fixed', isDraggable: false },
  { content: 'c', id: 'c' },
];

const move = ({ direction, id }: DraggableMove) =>
  moveItem({ direction, id, items })?.map((item) => item.id);

describe('moveItem', () => {
  it.each([
    {
      expected: ['a2', 'a1', 'b', 'fixed', 'c'],
      move: { direction: 'down', id: 'a1' },
      what: 'one place down inside a group',
    },
    {
      expected: ['a2', 'a1', 'b', 'fixed', 'c'],
      move: { direction: 'up', id: 'a2' },
      what: 'one place up inside a group',
    },
    {
      expected: ['b', 'a1', 'a2', 'fixed', 'c'],
      move: { direction: 'up', id: 'b' },
      what: 'past a whole group',
    },
    {
      expected: ['a1', 'a2', 'fixed', 'c', 'b'],
      move: { direction: 'down', id: 'b' },
      what: 'down past an item that stays in place, as a drop does',
    },
    {
      expected: ['a1', 'a2', 'c', 'b', 'fixed'],
      move: { direction: 'up', id: 'c' },
      what: 'up past an item that stays in place, as a drop does',
    },
  ] as const)('moves $what', ({ expected, move: args }) => {
    expect(move(args)).toEqual(expected);
  });

  it.each([
    { direction: 'up', id: 'a1' },
    { direction: 'down', id: 'a2' },
    { direction: 'down', id: 'c' },
  ] as const)('answers nothing for $id going $direction', (args) => {
    expect(move(args)).toBeUndefined();
  });
});
