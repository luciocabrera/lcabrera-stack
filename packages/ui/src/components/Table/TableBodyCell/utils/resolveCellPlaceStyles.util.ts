import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { resolveLineCardOrder } from '#ui/components/Table/utils/resolveLineCardOrder.util';

import { tableBodyCellStyles } from '../TableBodyCell.stylex';
import { tableBodyCellCardStyles } from '../TableBodyCellCard.stylex';

type ResolveCellPlaceStylesArgs = {
  readonly card?: TableCard;
  readonly place?: TableCellPlace;
};

const LINE_SLOT_OFFSETS: Partial<Record<TableCard['slot'], number>> = {
  field: 2,
  full: 3,
  lineTitle: 1,
};

export const resolveCellPlaceStyles = ({
  card,
  place,
}: ResolveCellPlaceStylesArgs) => {
  if (place === undefined) return [];

  if (place.kind === 'spanning')
    return [
      card?.slot === 'full' &&
        tableBodyCellCardStyles.order(resolveLineCardOrder(place.rowSpan)),
    ];

  return [
    !place.isLast && tableBodyCellStyles.innerLine,
    card &&
      tableBodyCellCardStyles.order(
        resolveLineCardOrder(place.index) + (LINE_SLOT_OFFSETS[card.slot] ?? 0),
      ),
  ];
};
