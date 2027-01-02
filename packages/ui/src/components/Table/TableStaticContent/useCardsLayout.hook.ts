import { use } from 'react';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { useHasTableCards } from '../hooks';
import { useTableView } from '../hooks/useTableView.hook';
import { hasTableCorner } from '../utils/hasTableCorner.util';
import {
  cardsAlways,
  cardsBelow,
  resizableFrom,
  resizableView,
  tableStaticContentStyles as styles,
} from './TableStaticContent.stylex';

export const useCardsLayout = () => {
  const presentation = use(TablePresentationContext);
  const { compactBelow, features } = presentation;
  const hasCards = useHasTableCards();
  const view = useTableView();
  const hasCorner = hasTableCorner(presentation);
  const resizableStylex =
    view === 'adaptive' ? resizableFrom[compactBelow] : resizableView[view];

  const tableBarStylex = hasCards ? resizableStylex : styles.resizable;

  return {
    cardsStylex: hasCards && [
      styles.cards,
      view === 'adaptive' ? cardsBelow[compactBelow] : cardsAlways[view],
    ],
    hasCards,
    hasCorner,
    hasSortAbove: hasCards && !hasCorner && features.columnMenu,
    scrollBarStylex: features.resize && tableBarStylex,
  };
};
