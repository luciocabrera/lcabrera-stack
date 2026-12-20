import { describe, expect, it } from 'vite-plus/test';

import { getInitialSelectMetaState } from './getInitialSelectMetaState.util';

const baseArgs = {
  attachedEdge: undefined,
  customStylex: undefined,
  describedBy: 'hint-id',
  hasOwnLabel: false,
  isAlwaysOpen: false,
  isBusy: false,
  isDisabled: false,
  isInvalid: true,
  isOpen: false,
  isOpenedByTouch: false,
  mode: 'single' as const,
  placeholder: 'Select...',
  placement: 'auto' as const,
  triggerId: 'trigger-id',
};

describe('getInitialSelectMetaState', () => {
  it('mirrors the args and hides the list while closed', () => {
    const state = getInitialSelectMetaState(baseArgs);

    expect(state).toEqual({ ...baseArgs, isListVisible: false });
  });

  it('pre-computes isListVisible when the dropdown is open', () => {
    expect(
      getInitialSelectMetaState({ ...baseArgs, isOpen: true }).isListVisible,
    ).toBe(true);
  });

  it('pre-computes isListVisible for always-open selects', () => {
    expect(
      getInitialSelectMetaState({ ...baseArgs, isAlwaysOpen: true })
        .isListVisible,
    ).toBe(true);
  });

  it('opens the floating list on the auto placement when none is given', () => {
    expect(
      getInitialSelectMetaState({ ...baseArgs, placement: undefined })
        .placement,
    ).toBe('auto');
  });
});
