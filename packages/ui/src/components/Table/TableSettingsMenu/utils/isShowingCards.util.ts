import type {
  TableCompactBelow,
  TableViewMode,
} from '#ui/components/Table/Table.types';

import { TABLE_PHONE_WIDTH_REM } from '#ui/components/Table/Table.constants';

type IsShowingCardsArgs = {
  readonly compactBelow: TableCompactBelow;
  readonly view: TableViewMode;
  readonly widthRem: number;
};

export const isShowingCards = ({
  compactBelow,
  view,
  widthRem,
}: IsShowingCardsArgs) =>
  view === 'cards' ||
  widthRem <
    (view === 'table'
      ? TABLE_PHONE_WIDTH_REM
      : Number(compactBelow.replace('rem', '')));
