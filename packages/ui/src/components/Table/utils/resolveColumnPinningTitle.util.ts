import type { Labels } from '#ui/contexts/LabelsContext';

import type { TableColumnLayoutLock } from '../Table.types';

type ResolveColumnPinningTitleArgs = {
  readonly labels: Pick<Labels, 'columnLayoutLocks' | 'table'>;
  readonly layoutLock: TableColumnLayoutLock | undefined;
};

export const resolveColumnPinningTitle = ({
  labels,
  layoutLock,
}: ResolveColumnPinningTitleArgs) => {
  if (layoutLock === undefined) return;

  const reason = labels.columnLayoutLocks[layoutLock];

  return layoutLock === 'group-key'
    ? labels.table.cannotPin(reason)
    : labels.table.wholeBand(reason);
};
