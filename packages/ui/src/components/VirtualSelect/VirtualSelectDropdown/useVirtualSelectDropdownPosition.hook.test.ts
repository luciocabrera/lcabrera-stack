// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { useVirtualSelectDropdownPosition } from './useVirtualSelectDropdownPosition.hook';

const observerCallbackRef: {
  current: ResizeObserverCallback | undefined;
} = { current: undefined };

const disconnectMock = vi.fn();

type StubRectArgs = {
  readonly bottom?: number;
  readonly element: HTMLElement;
  readonly height?: number;
  readonly left?: number;
  readonly top?: number;
  readonly width?: number;
};

const stubRect = ({
  bottom = 0,
  element,
  height = 0,
  left = 0,
  top = 0,
  width = 0,
}: StubRectArgs) => {
  element.getBoundingClientRect = () =>
    ({ bottom, height, left, top, width }) as DOMRect;
};

const setup = () => {
  const anchor = document.createElement('div');
  const dropdown = document.createElement('div');

  stubRect({ bottom: 100, element: anchor, left: 20, top: 80, width: 200 });
  stubRect({ element: dropdown, height: 150 });

  const onScrollAway = vi.fn();
  const view = renderHook(() =>
    useVirtualSelectDropdownPosition({
      anchorRef: { current: anchor },
      dropdownRef: { current: dropdown },
      isEnabled: true,
      onScrollAway,
      placement: 'auto',
    }),
  );

  return { anchor, dropdown, onScrollAway, view };
};

const observe = () => {
  act(() => {
    observerCallbackRef.current?.([], {} as ResizeObserver);
  });
};

beforeEach(() => {
  observerCallbackRef.current = undefined;

  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect = disconnectMock;
      observe = vi.fn();
      unobserve = vi.fn();

      constructor(callback: ResizeObserverCallback) {
        observerCallbackRef.current = callback;
      }
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
  document.body.replaceChildren();
});

describe('useVirtualSelectDropdownPosition', () => {
  it('measures nothing until the observer fires', () => {
    const { view } = setup();

    expect(view.result.current).toBeUndefined();
  });

  it('anchors below the trigger once observed', () => {
    const { view } = setup();

    observe();

    expect(view.result.current).toEqual({
      left: 20,
      maxHeight: globalThis.innerHeight - 100 - 12,
      side: 'below',
      top: 100,
      width: 200,
    });
  });

  it('keeps the same placement object when the geometry has not moved', () => {
    const { view } = setup();

    observe();
    const first = view.result.current;
    observe();

    expect(view.result.current).toBe(first);
  });

  it('replaces the placement when the trigger moves', () => {
    const { anchor, view } = setup();

    observe();
    const first = view.result.current;

    stubRect({ bottom: 300, element: anchor, left: 20, top: 280, width: 200 });
    observe();

    expect(view.result.current).not.toBe(first);
    expect(view.result.current).toEqual({
      left: 20,
      maxHeight: globalThis.innerHeight - 300 - 12,
      side: 'below',
      top: 300,
      width: 200,
    });
  });

  it('replaces the placement when only the width changes', () => {
    const { anchor, view } = setup();

    observe();
    const first = view.result.current;

    stubRect({ bottom: 100, element: anchor, left: 20, top: 80, width: 240 });
    observe();

    expect(view.result.current).not.toBe(first);
    expect(view.result.current?.width).toBe(240);
  });

  it('dismisses when a scroll moves the trigger away', () => {
    const { anchor, onScrollAway } = setup();
    const drawerBody = document.createElement('div');
    drawerBody.append(anchor);
    document.body.append(drawerBody);

    stubRect({ bottom: 60, element: anchor, left: 20, top: 40, width: 200 });
    drawerBody.dispatchEvent(new Event('scroll'));

    expect(onScrollAway).toHaveBeenCalledTimes(1);
  });

  it('stays open when a neighbour of the trigger scrolls', () => {
    const { anchor, onScrollAway } = setup();
    const drawerBody = document.createElement('div');
    const tabStrip = document.createElement('div');
    drawerBody.append(tabStrip, anchor);
    document.body.append(drawerBody);

    tabStrip.dispatchEvent(new Event('scroll'));

    expect(onScrollAway).not.toHaveBeenCalled();
  });

  it('measures a scroll against where the list was last placed', () => {
    const { anchor, onScrollAway } = setup();
    document.body.append(anchor);

    stubRect({ bottom: 60, element: anchor, left: 20, top: 40, width: 200 });
    observe();
    document.dispatchEvent(new Event('scroll'));

    expect(onScrollAway).not.toHaveBeenCalled();
  });

  it('opens the popover once, and only while enabled', () => {
    const showPopover = vi.fn();
    const matches = vi.fn(() => false);
    const anchor = document.createElement('div');
    const dropdown = Object.assign(document.createElement('div'), {
      matches,
      showPopover,
    });
    const refs = {
      anchorRef: { current: anchor },
      dropdownRef: { current: dropdown },
      onScrollAway: vi.fn(),
      placement: 'auto' as const,
    };

    const { rerender } = renderHook(
      ({ isEnabled }) => {
        useVirtualSelectDropdownPosition({ ...refs, isEnabled });
      },
      { initialProps: { isEnabled: false } },
    );
    expect(showPopover).not.toHaveBeenCalled();

    rerender({ isEnabled: true });
    expect(matches).toHaveBeenCalledWith(':popover-open');
    expect(showPopover).toHaveBeenCalledTimes(1);

    matches.mockReturnValue(true);
    rerender({ isEnabled: false });
    rerender({ isEnabled: true });
    expect(showPopover).toHaveBeenCalledTimes(1);
  });

  it('stays open when the option list inside the dropdown scrolls', () => {
    const { dropdown, onScrollAway } = setup();

    document.body.append(dropdown);
    const optionList = document.createElement('div');
    dropdown.append(optionList);

    optionList.dispatchEvent(new Event('scroll'));

    expect(onScrollAway).not.toHaveBeenCalled();
  });

  it('disconnects the observer on unmount', () => {
    const { view } = setup();

    view.unmount();

    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  it('does not observe while disabled', () => {
    const anchor = document.createElement('div');
    const dropdown = document.createElement('div');

    renderHook(() =>
      useVirtualSelectDropdownPosition({
        anchorRef: { current: anchor },
        dropdownRef: { current: dropdown },
        isEnabled: false,
        onScrollAway: vi.fn(),
        placement: 'auto',
      }),
    );

    expect(observerCallbackRef.current).toBeUndefined();
  });
});
