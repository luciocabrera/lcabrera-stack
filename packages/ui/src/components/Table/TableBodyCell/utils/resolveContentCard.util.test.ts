import { describe, expect, it } from 'vite-plus/test';

import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { resolveContentCard } from './resolveContentCard.util';

const cardIn = (slot: TableCard['slot']): TableCard => ({
  isLead: false,
  label: 'Name',
  slot,
});

describe('resolveContentCard', () => {
  it.each(['aside', 'field', 'full', 'lineTitle'] as const)(
    'leaves an empty %s out of the card',
    (slot) => {
      expect(
        resolveContentCard({
          card: cardIn(slot),
          content: '',
          isLoadingState: false,
        }),
      ).toStrictEqual(cardIn('hidden'));
    },
  );

  it.each(['actions', 'hidden', 'title'] as const)(
    'keeps the place of an empty %s',
    (slot) => {
      const card = cardIn(slot);

      expect(
        resolveContentCard({ card, content: '', isLoadingState: false }),
      ).toBe(card);
    },
  );

  it('keeps a field that has something to show, or is still loading', () => {
    const card = cardIn('field');

    expect(
      resolveContentCard({ card, content: 0, isLoadingState: false }),
    ).toBe(card);
    expect(
      resolveContentCard({ card, content: '', isLoadingState: true }),
    ).toBe(card);
  });

  it('makes no card for a table without cards', () => {
    expect(
      resolveContentCard({
        card: undefined,
        content: '',
        isLoadingState: false,
      }),
    ).toBeUndefined();
  });
});
