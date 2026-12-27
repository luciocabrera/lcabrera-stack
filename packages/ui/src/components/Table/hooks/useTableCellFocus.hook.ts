import type { FocusEvent } from 'react';

import { useEffect, useRef } from 'react';

import {
  useFocusTableCell,
  useReleaseTableGridFocus,
} from '#ui/components/Table/contexts/TableFocus/focus/actions';
import {
  useGetIsTableCellTabStop,
  useGetIsTableEntryCell,
  useGetTableCellFocusRequest,
} from '#ui/components/Table/contexts/TableFocus/focus/selectors';

import type { UseTableCellFocusArgs } from './useTableCellFocus.types';

import { getShouldApplyCellFocus } from './utils/getShouldApplyCellFocus.util';
import { isKeyboardEntry } from './utils/isKeyboardEntry.util';

export const useTableCellFocus = ({
  columnKey,
  rowIndex,
  rowKey,
}: UseTableCellFocusArgs) => {
  const cellRef = useRef<HTMLTableCellElement>(null);
  const isTabStop = useGetIsTableCellTabStop({ columnKey, rowKey });
  const isEntryCell = useGetIsTableEntryCell({ columnKey });
  const focusRequestId = useGetTableCellFocusRequest({ columnKey, rowKey });
  const focusTableCell = useFocusTableCell();
  const releaseTableGridFocus = useReleaseTableGridFocus();
  const releaseTableGridFocusRef = useRef(releaseTableGridFocus);

  useEffect(() => {
    releaseTableGridFocusRef.current = releaseTableGridFocus;
  });

  useEffect(() => {
    const cell = cellRef.current;

    if (focusRequestId === 0 || cell === null) return;

    const shouldApply = getShouldApplyCellFocus({
      activeElement: cell.ownerDocument.activeElement,
      cell,
    });

    if (shouldApply) cell.focus();
  }, [focusRequestId]);

  useEffect(() => {
    if (!isTabStop) return;

    return () => {
      releaseTableGridFocusRef.current({ columnKey, rowKey });
    };
  }, [columnKey, isTabStop, rowKey]);

  const handleFocus = ({ currentTarget }: FocusEvent<HTMLElement>) => {
    if (
      isKeyboardEntry({ isAwaitingEntry: isEntryCell, target: currentTarget })
    )
      return;

    focusTableCell({ columnKey, rowIndex, rowKey });
  };

  return {
    cellRef,
    onFocus: handleFocus,
    tabIndex: isTabStop || isEntryCell ? 0 : -1,
  };
};
