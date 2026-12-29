import type { PinnedColumnInfo } from '#ui/components/Table/Table.types';
import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';
import type { TableCard } from '#ui/components/Table/utils/resolveTableCards.util';

import { toPinnedRightInset } from '#ui/components/Table/utils/toPinnedRightInset.util';

import { tableBodyCellCardStyles } from '../TableBodyCellCard.stylex';

type ResolveCellCardStylesArgs = {
  readonly card?: TableCard;
  readonly pinInfo?: PinnedColumnInfo;
  readonly staticWidths?: TableStaticColumnWidths;
};

const resolvePinResets = (pinInfo: PinnedColumnInfo | undefined) => [
  pinInfo && tableBodyCellCardStyles.pinned,
  pinInfo?.side === 'left' &&
    tableBodyCellCardStyles.pinnedLeft(pinInfo.offset),
  pinInfo?.side === 'right' &&
    tableBodyCellCardStyles.pinnedRight(toPinnedRightInset(pinInfo.offset)),
  pinInfo?.isLastPinnedLeft && tableBodyCellCardStyles.pinnedShadowLeft,
  pinInfo?.isFirstPinnedRight && tableBodyCellCardStyles.pinnedShadowRight,
];

const LINE_SLOTS: ReadonlySet<TableCard['slot']> = new Set([
  'actions',
  'aside',
  'title',
]);

export const resolveCellCardStyles = ({
  card,
  pinInfo,
  staticWidths,
}: ResolveCellCardStylesArgs) => {
  if (card === undefined || staticWidths === undefined) return [];

  return [
    tableBodyCellCardStyles.cell(staticWidths),
    ...resolvePinResets(pinInfo),
    tableBodyCellCardStyles[card.slot],
    card.slot === 'actions' &&
      tableBodyCellCardStyles.actionsWidth(staticWidths.minWidth),
    card.isLead && tableBodyCellCardStyles.lead,
    (card.isLead || LINE_SLOTS.has(card.slot)) && tableBodyCellCardStyles.line,
  ];
};
