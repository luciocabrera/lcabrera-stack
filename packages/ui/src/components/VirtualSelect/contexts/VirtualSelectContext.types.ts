import type { RefObject } from 'react';

import type { VirtualListProviderProps } from '#ui/components/VirtualList/contexts/VirtualListContext.types';
import type { TStore } from '#ui/hooks/useStore.hook';

import type { VirtualSelectMetaState } from '../VirtualSelect.types';
import type { VirtualSelectTriggerRef } from '../VirtualSelectTrigger/VirtualSelectTrigger.types';

export type ToggleDropdownArgs = {
  readonly isTouch?: boolean;
};

export type VirtualSelectContextValue = {
  /** The rect a floating dropdown anchors to. A ref: it never triggers a render. */
  readonly anchorRef: RefObject<HTMLDivElement | null>;
  readonly metaStore: TStore<VirtualSelectMetaState>;
  readonly onCloseDropdown: () => void;
  readonly onToggleDropdown: (args?: ToggleDropdownArgs) => void;
  readonly triggerRef: VirtualSelectTriggerRef;
};

export type VirtualSelectMetaStateProps = Omit<
  VirtualSelectMetaState,
  'isListVisible' | 'placement'
> &
  Partial<Pick<VirtualSelectMetaState, 'placement'>> & {
    readonly onCloseDropdown: () => void;
    readonly onToggleDropdown: VirtualSelectContextValue['onToggleDropdown'];
  };

export type VirtualSelectProviderProps = VirtualListProviderProps & {
  readonly anchorRef: VirtualSelectContextValue['anchorRef'];
  readonly metaState: VirtualSelectMetaStateProps;
  readonly triggerRef: VirtualSelectTriggerRef;
};
