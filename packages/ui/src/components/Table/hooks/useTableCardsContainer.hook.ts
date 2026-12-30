import { use } from 'react';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import {
  cardsAlways,
  cardsBelow,
  tableStaticContentStyles,
} from '../TableStaticContent/TableStaticContent.stylex';
import { useHasTableCards } from './useHasTableCards.hook';
import { useTableView } from './useTableView.hook';

export const useTableCardsContainer = () => {
  const { compactBelow } = use(TablePresentationContext);
  const hasCards = useHasTableCards();
  const view = useTableView();

  if (!hasCards) return;

  return [
    tableStaticContentStyles.cards,
    view === 'adaptive' ? cardsBelow[compactBelow] : cardsAlways[view],
  ];
};
