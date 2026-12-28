// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const {
  focusSearchMock,
  metaState,
  setMetaState,
  toggleDropdownMock,
  toggleOptionMock,
  useGetSelectedValuesMock,
  useVirtualSelectTagOverflowMock,
} = vi.hoisted(() => {
  const initialMetaState = {
    describedBy: undefined as string | undefined,
    hasOwnLabel: false,
    isAlwaysOpen: false,
    isBusy: false,
    isDisabled: false,
    isInvalid: undefined as boolean | undefined,
    isOpen: false,
    labelId: undefined as string | undefined,
    listboxId: 'listbox-id',
    mode: 'single',
    placeholder: 'Pick one',
    triggerId: undefined as string | undefined,
  };
  const state = { current: { ...initialMetaState } };

  return {
    focusSearchMock: vi.fn(),
    metaState: state,
    setMetaState: (next: Partial<typeof initialMetaState>) => {
      state.current = { ...initialMetaState, ...next };
    },
    toggleDropdownMock: vi.fn(),
    toggleOptionMock: vi.fn(),
    useGetSelectedValuesMock: vi.fn<() => readonly string[]>(() => []),
    useVirtualSelectTagOverflowMock: vi.fn(() => 0),
  };
});

vi.mock('../contexts/meta/actions', () => ({
  useToggleDropdown: () => toggleDropdownMock,
}));

vi.mock('../contexts/meta/selectors', () => ({
  useGetAttachedEdge: () => undefined,
  useGetDescribedBy: () => metaState.current.describedBy,
  useGetHasOwnLabel: () => metaState.current.hasOwnLabel,
  useGetIsAlwaysOpen: () => metaState.current.isAlwaysOpen,
  useGetIsBusy: () => metaState.current.isBusy,
  useGetIsDisabled: () => metaState.current.isDisabled,
  useGetIsInert: () => metaState.current.isBusy || metaState.current.isDisabled,
  useGetIsInvalid: () => metaState.current.isInvalid,
  useGetIsOpen: () => metaState.current.isOpen,
  useGetMode: () => metaState.current.mode,
  useGetPlaceholder: () => metaState.current.placeholder,
  useGetTriggerId: () => metaState.current.triggerId,
}));

vi.mock('#ui/components/VirtualList/contexts/list/selectors', () => ({
  useGetIsTopAttached: () => false,
  useGetLabelId: () => metaState.current.labelId,
  useGetListboxId: () => metaState.current.listboxId,
  useGetOptionAvatar: () => undefined,
}));

vi.mock('#ui/components/VirtualList/contexts/list/actions', () => ({
  useFocusSearch: () => focusSearchMock,
}));

vi.mock('../contexts/useVirtualSelectTriggerRef.hook', () => {
  const triggerRef = { current: undefined };

  return { useVirtualSelectTriggerRef: () => triggerRef };
});

vi.mock('#ui/components/VirtualList/contexts/data/actions', () => ({
  useToggleOption: () => toggleOptionMock,
}));

vi.mock('#ui/components/VirtualList/contexts/data/selectors', () => ({
  useGetSelectedValues: useGetSelectedValuesMock,
}));

const { useTriggerStylePropsMock } = vi.hoisted(() => ({
  useTriggerStylePropsMock: vi.fn(() => ({})),
}));

vi.mock('./hooks/useTriggerStyleProps.hook', () => ({
  useTriggerStyleProps: useTriggerStylePropsMock,
}));

vi.mock('../hooks', () => ({
  useVirtualSelectTagOverflow: useVirtualSelectTagOverflowMock,
}));

import { VirtualSelectTrigger } from './VirtualSelectTrigger.component';

beforeEach(() => {
  setMetaState({});
  useGetSelectedValuesMock.mockReturnValue([]);
  useVirtualSelectTagOverflowMock.mockReturnValue(0);
});

afterEach(() => {
  cleanup();
});

describe('VirtualSelectTrigger', () => {
  it('renders the placeholder in the native button trigger and dispatches the toggle action', () => {
    render(<VirtualSelectTrigger />);

    const trigger = screen.getByRole('button', { name: 'Pick one' });

    expect(trigger.tagName).toBe('BUTTON');

    fireEvent.click(trigger);

    expect(toggleDropdownMock).toHaveBeenCalledTimes(1);
  });

  it('styles the native button trigger as a plain, untagged, interactive trigger', () => {
    render(<VirtualSelectTrigger />);

    expect(useTriggerStylePropsMock).toHaveBeenCalledWith({
      hasTags: false,
      isStatic: false,
    });
  });

  it('is named by the visible label and then by its own content', () => {
    setMetaState({
      hasOwnLabel: true,
      labelId: 'status',
      triggerId: 'status-trigger',
    });

    render(
      <>
        <span id='status'>Status</span>
        <VirtualSelectTrigger />
      </>,
    );

    const trigger = screen.getByRole('button', { name: 'Status Pick one' });

    expect(trigger.id).toBe('status-trigger');
  });

  it('carries no label wiring without a visible label', () => {
    render(<VirtualSelectTrigger />);

    const trigger = screen.getByRole('button', { name: 'Pick one' });

    expect(trigger.getAttribute('aria-labelledby')).toBeNull();
    expect(trigger.getAttribute('id')).toBeNull();
  });

  it('renders the selected single label from the store', () => {
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);

    render(<VirtualSelectTrigger />);

    expect(screen.getByRole('button', { name: 'Alpha' })).toBeTruthy();
  });

  it('renders disabled and does not toggle while busy', () => {
    setMetaState({ isBusy: true });

    render(<VirtualSelectTrigger />);

    const trigger = screen.getByRole('button', { name: 'Pick one' });

    expect(trigger.hasAttribute('disabled')).toBe(true);

    fireEvent.click(trigger);

    expect(toggleDropdownMock).not.toHaveBeenCalled();
  });

  it('renders multi-mode tags and dispatches removal through the toggle-option action', () => {
    setMetaState({ mode: 'multi' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha', 'Bravo']);
    useVirtualSelectTagOverflowMock.mockReturnValue(2);

    render(<VirtualSelectTrigger />);

    expect(screen.getByRole('button', { name: 'Remove Bravo' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Alpha' }));

    expect(toggleOptionMock).toHaveBeenCalledWith('Alpha');
  });

  it('hides overflowing tags behind the "+N more" badge', () => {
    setMetaState({ mode: 'multi' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha', 'Bravo', 'Charlie']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);

    render(<VirtualSelectTrigger />);

    expect(screen.getByRole('button', { name: 'Remove Alpha' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remove Bravo' })).toBeNull();
    expect(screen.getByText('+2 more')).toBeTruthy();
  });

  it('renders the static div shell without interaction when always open', () => {
    setMetaState({ isAlwaysOpen: true });

    render(<VirtualSelectTrigger />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(document.querySelector('[data-chevron]')).toBeNull();
  });
});

describe('a trigger with a label outside it', () => {
  it('is named by the label and described by its value and the hint', () => {
    setMetaState({
      describedBy: 'hint',
      isInvalid: true,
      labelId: 'status',
      triggerId: 'trigger',
    });
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);

    render(
      <>
        <span id='status'>Status</span>
        <VirtualSelectTrigger />
      </>,
    );

    const trigger = screen.getByRole('button', { name: 'Status' });

    expect(trigger.getAttribute('aria-describedby')).toBe(
      'trigger-value-0 hint',
    );
    expect(document.querySelector('#trigger-value-0')?.textContent).toBe(
      'Alpha',
    );
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe('listbox-id');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
  });

  it('is described by the tags it shows and the count of the rest', () => {
    setMetaState({ labelId: 'status', mode: 'multi', triggerId: 'trigger' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha', 'Bravo', 'Charlie']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);

    render(<VirtualSelectTrigger />);

    const describedBy = document
      .querySelector('#trigger')
      ?.getAttribute('aria-describedby');

    expect(
      describedBy
        ?.split(' ')
        .map((id) => document.querySelector(`#${id}`)?.textContent),
    ).toEqual(['Alpha', '+2 more']);
  });

  it('is described by its placeholder while empty', () => {
    setMetaState({ labelId: 'status', triggerId: 'trigger' });

    render(<VirtualSelectTrigger />);

    expect(document.querySelector('#trigger-value-0')?.textContent).toBe(
      'Pick one',
    );
    expect(
      document.querySelector('#trigger')?.getAttribute('aria-describedby'),
    ).toBe('trigger-value-0');
  });
});

const renderAndPress = (key: string) => {
  render(<VirtualSelectTrigger />);

  return fireEvent.keyDown(screen.getAllByRole('button')[0] as HTMLElement, {
    key,
  });
};

describe('the keys of a trigger', () => {
  it('opens from an arrow', () => {
    expect(renderAndPress('ArrowDown')).toBe(false);
    expect(toggleDropdownMock).toHaveBeenCalledTimes(1);
    expect(focusSearchMock).not.toHaveBeenCalled();
  });

  it('enters the list from an arrow when it is already open', () => {
    setMetaState({ isOpen: true });

    expect(renderAndPress('ArrowDown')).toBe(false);
    expect(focusSearchMock).toHaveBeenCalledTimes(1);
    expect(toggleDropdownMock).not.toHaveBeenCalled();
    expect(toggleOptionMock).not.toHaveBeenCalled();
  });

  it('leaves Enter to the native button', () => {
    expect(renderAndPress('Enter')).toBe(true);
    expect(toggleDropdownMock).not.toHaveBeenCalled();
  });

  it('opens a trigger full of tags with Enter', () => {
    setMetaState({ mode: 'multi' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);

    expect(renderAndPress('Enter')).toBe(false);
    expect(toggleDropdownMock).toHaveBeenCalledTimes(1);
  });

  it('clears a single value', () => {
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);

    expect(renderAndPress('Delete')).toBe(false);
    expect(toggleOptionMock).toHaveBeenCalledExactlyOnceWith('Alpha');
  });

  it('clears nothing when empty', () => {
    expect(renderAndPress('Delete')).toBe(true);
    expect(toggleOptionMock).not.toHaveBeenCalled();
  });

  it('clears nothing in multi mode', () => {
    setMetaState({ mode: 'multi' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);

    expect(renderAndPress('Delete')).toBe(true);
    expect(toggleOptionMock).not.toHaveBeenCalled();
  });

  it('ignores the keys of a remove button inside it', () => {
    setMetaState({ mode: 'multi' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);
    render(<VirtualSelectTrigger />);

    const remove = screen.getByRole('button', { name: 'Remove Alpha' });

    expect(fireEvent.keyDown(remove, { key: 'Enter' })).toBe(true);
    expect(toggleDropdownMock).not.toHaveBeenCalled();
  });

  it('ignores every key while inert', () => {
    setMetaState({ isDisabled: true });

    expect(renderAndPress('ArrowDown')).toBe(true);
    expect(toggleDropdownMock).not.toHaveBeenCalled();
  });
});

describe('a click on a trigger', () => {
  it('does nothing on an inert trigger full of tags', () => {
    setMetaState({ isDisabled: true, mode: 'multi' });
    useGetSelectedValuesMock.mockReturnValue(['Alpha']);
    useVirtualSelectTagOverflowMock.mockReturnValue(1);
    render(<VirtualSelectTrigger />);

    fireEvent.click(screen.getByText('Alpha'));

    expect(toggleDropdownMock).not.toHaveBeenCalled();
  });

  it.each([
    { isTouch: true, pointerType: 'touch' },
    { isTouch: false, pointerType: 'mouse' },
  ])('says whether it came from a finger: %o', ({ isTouch, pointerType }) => {
    render(<VirtualSelectTrigger />);

    const event = Object.assign(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
      { pointerType },
    );
    fireEvent(screen.getByRole('button'), event);

    expect(toggleDropdownMock).toHaveBeenCalledWith({ isTouch });
  });
});

describe('a disabled trigger', () => {
  it('is inert exactly as a busy one is', () => {
    setMetaState({ isDisabled: true });

    render(<VirtualSelectTrigger />);

    const trigger = screen.getByRole('button', { name: 'Pick one' });

    expect(trigger.hasAttribute('disabled')).toBe(true);
    expect(trigger.getAttribute('aria-disabled')).toBe('true');

    fireEvent.click(trigger);

    expect(toggleDropdownMock).not.toHaveBeenCalled();
  });
});
