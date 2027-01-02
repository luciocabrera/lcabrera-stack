import { describe, expect, it } from 'vite-plus/test';

import { reorderItems } from './reorderItems.util';

type ReorderArgs = { readonly fromId?: string; readonly toId?: string };

const items = [
  { content: 'a1', groupId: 'a', id: 'a1' },
  { content: 'a2', groupId: 'a', id: 'a2' },
  { content: 'b', id: 'b' },
];

const reorder = ({ fromId, toId }: ReorderArgs) =>
  reorderItems({ fromId, items, toId })?.map(({ id }) => id);

describe('reorderItems', () => {
  it('puts the item in the place of the other one', () => {
    expect(reorder({ fromId: 'a1', toId: 'a2' })).toEqual(['a2', 'a1', 'b']);
    expect(reorder({ fromId: 'b', toId: 'a1' })).toEqual(['b', 'a1', 'a2']);
  });

  it('refuses a place that splits a group', () => {
    expect(reorder({ fromId: 'b', toId: 'a2' })).toBeUndefined();
  });

  it.each([
    { toId: 'a1' },
    { fromId: 'a1' },
    { fromId: 'missing', toId: 'a1' },
    { fromId: 'a1', toId: 'missing' },
    { fromId: 'a1', toId: 'a1' },
  ])('answers nothing for %o', (args) => {
    expect(reorder(args)).toBeUndefined();
  });
});
