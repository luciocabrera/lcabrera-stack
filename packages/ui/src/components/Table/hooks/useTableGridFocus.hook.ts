import type { FocusEvent, KeyboardEvent } from 'react';

import {
  useEnterTableGrid,
  useLeaveTableGrid,
  useMoveTableGridFocus,
} from '#ui/components/Table/contexts/TableFocus/focus/actions';
import { useGetIsTableGridTabStop } from '#ui/components/Table/contexts/TableFocus/focus/selectors';

import { enterGridCell } from './utils/enterGridCell.service';
import { getIsGridNavigationTarget } from './utils/getIsGridNavigationTarget.util';
import { isKeyboardEntry } from './utils/isKeyboardEntry.util';
import { leaveGridCell } from './utils/leaveGridCell.service';

type UseTableGridFocusArgs = {
  readonly hasRows: boolean;
};

export const useTableGridFocus = <TData extends Record<string, unknown>>({
  hasRows,
}: UseTableGridFocusArgs) => {
  const isTabStop = useGetIsTableGridTabStop();
  const enterTableGrid = useEnterTableGrid<TData>();
  const leaveTableGrid = useLeaveTableGrid();
  const moveTableGridFocus = useMoveTableGridFocus<TData>();

  const handleBlur = (event: FocusEvent<HTMLTableElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;

    leaveTableGrid();
  };

  const handleFocus = ({
    currentTarget,
    target,
  }: FocusEvent<HTMLTableElement>) => {
    const isEntry =
      target === currentTarget ||
      isKeyboardEntry({ isAwaitingEntry: isTabStop, target });

    if (isEntry) enterTableGrid();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (!event.defaultPrevented && leaveGridCell(event)) {
      event.preventDefault();

      return;
    }

    const isOwnEvent = getIsGridNavigationTarget({
      grid: event.currentTarget,
      target: event.target,
    });

    if (!isOwnEvent) return;

    if (enterGridCell(event)) {
      event.preventDefault();

      return;
    }

    const wasHandled = moveTableGridFocus({
      isRangeModifier: event.ctrlKey || event.metaKey,
      key: event.key,
    });

    if (wasHandled) event.preventDefault();
  };

  return {
    onBlur: handleBlur,
    onFocus: handleFocus,
    onKeyDown: handleKeyDown,
    tabIndex: isTabStop && !hasRows ? 0 : -1,
  };
};
