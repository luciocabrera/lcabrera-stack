import type { TableFocusState } from '#ui/components/Table/Table.types';

export const isGridAwaitingEntry = ({
  isGridFocused,
  rowKey,
}: Pick<TableFocusState, 'isGridFocused' | 'rowKey'>) =>
  !isGridFocused || rowKey === undefined;
