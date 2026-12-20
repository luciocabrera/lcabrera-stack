import type { RefObject } from 'react';

import { useEffect, useLayoutEffect, useState } from 'react';

import type { VirtualSelectPlacement } from '../VirtualSelect.types';
import type { DropdownPlacement } from './VirtualSelectDropdown.types';

import { hasScrollMovedTrigger } from './utils/hasScrollMovedTrigger.util';
import { resolveDropdownPlacement } from './utils/resolveDropdownPlacement.util';
import {
  DROPDOWN_GAP_PX,
  DROPDOWN_MIN_USABLE_HEIGHT_PX,
} from './VirtualSelectDropdown.constants';

type UseVirtualSelectDropdownPositionArgs = {
  readonly anchorRef: RefObject<HTMLDivElement | null>;
  readonly dropdownRef: RefObject<HTMLDivElement | null>;
  readonly isEnabled: boolean;
  readonly onScrollAway: () => void;
  readonly placement: VirtualSelectPlacement;
};

export const useVirtualSelectDropdownPosition = ({
  anchorRef,
  dropdownRef,
  isEnabled,
  onScrollAway,
  placement: preferredPlacement,
}: UseVirtualSelectDropdownPositionArgs) => {
  const [placement, setPlacement] = useState<DropdownPlacement>();

  useLayoutEffect(() => {
    const dropdownElement = dropdownRef.current;

    if (!isEnabled || !dropdownElement) return;

    if (
      typeof dropdownElement.showPopover === 'function' &&
      !dropdownElement.matches(':popover-open')
    ) {
      dropdownElement.showPopover();
    }
  }, [dropdownRef, isEnabled]);

  useEffect(() => {
    const anchorElement = anchorRef.current;
    const dropdownElement = dropdownRef.current;

    if (!isEnabled || !anchorElement || !dropdownElement) return;

    let anchorRect = anchorElement.getBoundingClientRect();

    const reposition = () => {
      anchorRect = anchorElement.getBoundingClientRect();

      const next = resolveDropdownPlacement({
        anchorRect,
        dropdownHeight: dropdownElement.getBoundingClientRect().height,
        gap: DROPDOWN_GAP_PX,
        minUsableHeight: DROPDOWN_MIN_USABLE_HEIGHT_PX,
        placement: preferredPlacement,
        viewportHeight: globalThis.innerHeight,
      });

      setPlacement((current) =>
        current?.left === next.left &&
        current.maxHeight === next.maxHeight &&
        current.side === next.side &&
        current.top === next.top &&
        current.width === next.width
          ? current
          : next,
      );
    };

    const handleScrollAway = (event: Event) => {
      const { target } = event;

      if (hasScrollMovedTrigger({ anchorElement, anchorRect, target })) {
        onScrollAway();
      }
    };

    globalThis.addEventListener('scroll', handleScrollAway, {
      capture: true,
      passive: true,
    });

    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(reposition);

    resizeObserver?.observe(document.documentElement);
    resizeObserver?.observe(anchorElement);
    resizeObserver?.observe(dropdownElement);

    return () => {
      globalThis.removeEventListener('scroll', handleScrollAway, {
        capture: true,
      });
      resizeObserver?.disconnect();
    };
  }, [anchorRef, dropdownRef, isEnabled, onScrollAway, preferredPlacement]);

  return placement;
};
