import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';

import { VirtualListContent } from '#ui/components/VirtualList';
import { useGetShouldFillHeight } from '#ui/components/VirtualList/contexts/list/selectors';

import { useCloseDropdown } from '../contexts/meta/actions';
import {
  useGetCustomStylex,
  useGetIsAlwaysOpen,
  useGetIsListVisible,
  useGetPlacement,
} from '../contexts/meta/selectors';
import { useVirtualSelectAnchorRef } from '../contexts/useVirtualSelectAnchorRef.hook';
import { useEnterList } from './useEnterList.hook';
import { useSyncIsTopAttached } from './useSyncIsTopAttached.hook';
import { useVirtualSelectDropdownPosition } from './useVirtualSelectDropdownPosition.hook';
import { resolveDropdownStyles } from './utils/resolveDropdownStyles.util';
import { resolvePopoverMode } from './utils/resolvePopoverMode.util';
import { HAS_POPOVER_SUPPORT } from './VirtualSelectDropdown.constants';

export const VirtualSelectDropdown = () => {
  const anchorRef = useVirtualSelectAnchorRef();
  const customStylex = useGetCustomStylex();
  const isAlwaysOpen = useGetIsAlwaysOpen();
  const isListVisible = useGetIsListVisible();
  const preferredPlacement = useGetPlacement();
  const shouldFillHeight = useGetShouldFillHeight();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const closeDropdown = useCloseDropdown();

  const isFloating = !isAlwaysOpen;
  const placement = useVirtualSelectDropdownPosition({
    anchorRef,
    dropdownRef,
    isEnabled: isFloating && isListVisible,
    onScrollAway: closeDropdown,
    placement: preferredPlacement,
  });

  useEnterList({ isEnabled: isFloating && isListVisible });
  useSyncIsTopAttached({ isAlwaysOpen, placement });

  if (!isListVisible) return;

  return (
    <div
      data-testid='virtual-select-dropdown'
      popover={resolvePopoverMode({
        hasPopoverSupport: HAS_POPOVER_SUPPORT,
        isFloating,
      })}
      ref={dropdownRef}
      {...stylex.props(
        ...resolveDropdownStyles({
          customStylex,
          isAlwaysOpen,
          isFloating,
          placement,
          shouldFillHeight,
        }),
      )}
    >
      <VirtualListContent />
    </div>
  );
};
