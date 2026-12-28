import type { ReactNode } from 'react';

import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { isEmptyCellContent } from './isEmptyCellContent.util';

type ResolveContentCardArgs = {
  readonly card: TableCard | undefined;
  readonly content: ReactNode;
  readonly isLoadingState: boolean;
};

const LEFT_OUT_SLOTS: ReadonlySet<TableCard['slot']> = new Set([
  'aside',
  'field',
  'full',
  'lineTitle',
]);

export const resolveContentCard = ({
  card,
  content,
  isLoadingState,
}: ResolveContentCardArgs): TableCard | undefined =>
  card !== undefined &&
  !isLoadingState &&
  LEFT_OUT_SLOTS.has(card.slot) &&
  isEmptyCellContent(content)
    ? { ...card, slot: 'hidden' }
    : card;
