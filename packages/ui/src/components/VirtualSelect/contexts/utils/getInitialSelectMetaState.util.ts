import type { VirtualSelectMetaState } from '../../VirtualSelect.types';

type GetInitialSelectMetaStateArgs = Omit<
  VirtualSelectMetaState,
  'isListVisible' | 'placement'
> &
  Partial<Pick<VirtualSelectMetaState, 'placement'>>;

export const getInitialSelectMetaState = ({
  attachedEdge,
  customStylex,
  describedBy,
  hasOwnLabel,
  isAlwaysOpen,
  isBusy,
  isDisabled,
  isInvalid,
  isOpen,
  isOpenedByTouch,
  mode,
  placeholder,
  placement = 'auto',
  triggerId,
}: GetInitialSelectMetaStateArgs) => {
  const state: VirtualSelectMetaState = {
    attachedEdge,
    customStylex,
    describedBy,
    hasOwnLabel,
    isAlwaysOpen,
    isBusy,
    isDisabled,
    isInvalid,
    isListVisible: isAlwaysOpen || isOpen,
    isOpen,
    isOpenedByTouch,
    mode,
    placeholder,
    placement,
    triggerId,
  };

  return state;
};
