import type { ColumnPinningState, DataKey } from '../Table.types';

import { applyPin } from '../TableSettingsDrawer/ColumnOrderSection/utils';

type GetNewPinningBasedOnColumnKeyArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly columnPinning?: 'left' | 'right';
  readonly existingPinning?: ColumnPinningState<TData>;
  readonly staticKeys?: Set<string>;
};
export const getNewPinningBasedOnColumnKey = <TData>({
  columnKey,
  columnPinning,
  existingPinning = { left: [], right: [] },
  staticKeys,
}: GetNewPinningBasedOnColumnKeyArgs<TData>) => {
  const newPinning: ColumnPinningState<TData> = columnPinning
    ? applyPin<TData>({
        columnKey,
        columnPinning: existingPinning,
        side: columnPinning,
        staticKeys,
      })
    : {
        left: existingPinning.left.filter((k) => k !== columnKey),
        right: existingPinning.right.filter((k) => k !== columnKey),
      };

  return newPinning;
};
