/**
 * How much wider than its declared width the pinned actions column is.
 * In the static layout it grows to fit a labelled button, which the sticky offsets, computed from declared widths, cannot know.
 */

import type { RefObject } from 'react';

import { useState } from 'react';

import { useResizeObserver } from '#ui/hooks';

import { useGetPinnedColumnOffsets } from '../contexts/TableConfig/columns/selectors';
import { ACTIONS_COLUMN_KEY } from '../Table.constants';

type UseActionsExtraWidthArgs = {
  readonly containerRef: RefObject<HTMLElement | null>;
};

export const useActionsExtraWidth = ({
  containerRef,
}: UseActionsExtraWidthArgs) => {
  const [extraWidth, setExtraWidth] = useState(0);
  const hasPinnedActions =
    useGetPinnedColumnOffsets()[ACTIONS_COLUMN_KEY] !== undefined;

  useResizeObserver({
    box: 'border-box',
    getTarget: () =>
      hasPinnedActions
        ? containerRef.current?.querySelector<HTMLElement>(
            ':scope thead > tr:last-child > th:last-child',
          )
        : undefined,
    onMeasure: (header) => {
      const declared = Number(
        getComputedStyle(header).minWidth.replace('px', ''),
      );

      setExtraWidth(Math.max(0, header.offsetWidth - declared) || 0);
    },
  });

  return hasPinnedActions ? extraWidth : 0;
};
