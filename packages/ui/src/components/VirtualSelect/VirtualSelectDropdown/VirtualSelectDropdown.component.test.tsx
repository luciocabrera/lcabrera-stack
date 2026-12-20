// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const {
  contentRenderCount,
  metaState,
  placementState,
  setIsTopAttachedMock,
  setMetaState,
  useEnterListMock,
} = vi.hoisted(() => {
  const initialMetaState = {
    customStylex: undefined as stylex.StyleXStyles | undefined,
    isAlwaysOpen: false,
    isListVisible: true,
    shouldFillHeight: false,
  };
  const state = { current: { ...initialMetaState } };

  return {
    contentRenderCount: { current: 0 },
    metaState: state,
    placementState: {
      current: undefined as
        | undefined
        | {
            readonly left: number;
            readonly maxHeight: number;
            readonly side: 'above' | 'below';
            readonly top: number;
            readonly width: number;
          },
    },
    setIsTopAttachedMock: vi.fn(),
    setMetaState: (next: Partial<typeof initialMetaState>) => {
      state.current = { ...initialMetaState, ...next };
    },
    useEnterListMock: vi.fn(),
  };
});

vi.mock('#ui/components/VirtualList', () => ({
  VirtualListContent: () => {
    contentRenderCount.current += 1;
    return <div data-testid='virtual-list-content'>Virtual list content</div>;
  },
}));

vi.mock('#ui/components/VirtualList/contexts/list/actions', () => ({
  useSetIsTopAttached: () => setIsTopAttachedMock,
}));

vi.mock('#ui/components/VirtualList/contexts/list/selectors', () => ({
  useGetShouldFillHeight: () => metaState.current.shouldFillHeight,
}));

vi.mock('../contexts/meta/selectors', () => ({
  useGetCustomStylex: () => metaState.current.customStylex,
  useGetIsAlwaysOpen: () => metaState.current.isAlwaysOpen,
  useGetIsListVisible: () => metaState.current.isListVisible,
  useGetPlacement: () => 'auto',
}));

// The dropdown anchors to the shell container; these cases mount it without a
// provider, so stand in a detached element. Built once in the factory, not per
// render, or the position effect's dependency would change every render.
vi.mock('../contexts/useVirtualSelectAnchorRef.hook', () => {
  const anchorRef = { current: document.createElement('div') };

  return { useVirtualSelectAnchorRef: () => anchorRef };
});

vi.mock('./useEnterList.hook', () => ({ useEnterList: useEnterListMock }));

vi.mock('./useVirtualSelectDropdownPosition.hook', () => ({
  useVirtualSelectDropdownPosition: () => placementState.current,
}));

vi.mock('../contexts/meta/actions', () => ({
  useCloseDropdown: () => vi.fn(),
}));

import { VirtualSelectDropdown } from './VirtualSelectDropdown.component';

const consumerStyles = stylex.create({
  positionReset: { position: 'relative' },
  surfaceTweak: { boxShadow: 'none' },
});

beforeEach(() => {
  setMetaState({});
  placementState.current = undefined;
  contentRenderCount.current = 0;
});

afterEach(() => {
  cleanup();
});

describe('VirtualSelectDropdown', () => {
  it('renders nothing while the list is hidden', () => {
    setMetaState({ isListVisible: false });

    const { container } = render(<VirtualSelectDropdown />);

    expect(container.firstChild).toBeNull();
    expect(contentRenderCount.current).toBe(0);
  });

  it('renders the shell around the provider-less list content', () => {
    render(<VirtualSelectDropdown />);

    expect(screen.getByTestId('virtual-select-dropdown')).toBeTruthy();
    expect(screen.getByTestId('virtual-list-content').textContent).toBe(
      'Virtual list content',
    );
  });

  it('keeps the shell when positioned static and fill-height', () => {
    setMetaState({ isAlwaysOpen: true, shouldFillHeight: true });

    render(<VirtualSelectDropdown />);

    expect(screen.getByTestId('virtual-select-dropdown')).toBeTruthy();
    expect(contentRenderCount.current).toBe(1);
    expect(setIsTopAttachedMock).toHaveBeenLastCalledWith(true);
  });

  it('reports an unplaced floating list as not attached to its trigger', () => {
    render(<VirtualSelectDropdown />);

    expect(setIsTopAttachedMock).toHaveBeenLastCalledWith(false);
  });

  it('does not let a consumer style override its own positioning', () => {
    render(<VirtualSelectDropdown />);
    const positionedClassName = screen.getByTestId(
      'virtual-select-dropdown',
    ).className;

    cleanup();
    setMetaState({ customStylex: consumerStyles.positionReset });
    render(<VirtualSelectDropdown />);

    const resetClassName = screen.getByTestId(
      'virtual-select-dropdown',
    ).className;
    const survivors = positionedClassName
      .split(' ')
      .filter((className) => resetClassName.split(' ').includes(className));

    expect(survivors).toEqual(positionedClassName.split(' '));
  });

  it('still lets a consumer style override the floating surface', () => {
    render(<VirtualSelectDropdown />);
    const baseClassName = screen.getByTestId(
      'virtual-select-dropdown',
    ).className;

    cleanup();
    setMetaState({ customStylex: consumerStyles.surfaceTweak });
    render(<VirtualSelectDropdown />);

    const tweakedClassName = screen.getByTestId(
      'virtual-select-dropdown',
    ).className;

    expect(tweakedClassName).not.toBe(baseClassName);
  });

  it('reports the list attached to its trigger once placed below it', () => {
    placementState.current = {
      left: 0,
      maxHeight: 400,
      side: 'below',
      top: 40,
      width: 200,
    };

    render(<VirtualSelectDropdown />);

    expect(setIsTopAttachedMock).toHaveBeenLastCalledWith(true);
  });

  it('reports the list detached from its trigger once placed above it', () => {
    placementState.current = {
      left: 0,
      maxHeight: 400,
      side: 'above',
      top: 0,
      width: 200,
    };

    render(<VirtualSelectDropdown />);

    expect(setIsTopAttachedMock).toHaveBeenLastCalledWith(false);
  });

  it.each([
    { isAlwaysOpen: false, isEnabled: true, isListVisible: true },
    { isAlwaysOpen: false, isEnabled: false, isListVisible: false },
    { isAlwaysOpen: true, isEnabled: false, isListVisible: true },
  ])(
    'enters the list only when a floating one opens: %o',
    ({ isAlwaysOpen, isEnabled, isListVisible }) => {
      setMetaState({ isAlwaysOpen, isListVisible });

      render(<VirtualSelectDropdown />);

      expect(useEnterListMock).toHaveBeenLastCalledWith({ isEnabled });
    },
  );
});
