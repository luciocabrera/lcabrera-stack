// @vitest-environment jsdom

import type { VirtualSelect } from '@lcabrera/ui/components/VirtualSelect';
import type { ComponentProps } from 'react';

import { act, cleanup, render } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import {
  FETCH_DELAY_MS,
  FETCH_PAGE_SIZE,
  LARGE_DATASET,
} from '../showcaseData.util';
import { VirtualSelectSection } from './VirtualSelectSection.component';

type VirtualSelectProps = ComponentProps<typeof VirtualSelect>;

const { selectProps } = vi.hoisted(() => ({
  selectProps: { fetching: undefined as undefined | VirtualSelectProps },
}));

vi.mock(
  import('@lcabrera/ui/components/VirtualSelect'),
  async (importOriginal) => {
    const original = await importOriginal();

    return {
      ...original,
      VirtualSelect: (props: VirtualSelectProps) => {
        if (props.onFetchInitial) selectProps.fetching = props;

        return <original.VirtualSelect {...props} />;
      },
    };
  },
);

class ResizeObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
}

const dataState = () => selectProps.fetching?.dataState;
const loadedData = () => dataState()?.data;

const finishFetch = () => {
  act(() => {
    vi.advanceTimersByTime(FETCH_DELAY_MS);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  selectProps.fetching = undefined;
});

describe('VirtualSelectSection', () => {
  it('loads the first page, then the next one on request', () => {
    render(<VirtualSelectSection />);
    expect(dataState()).toEqual({
      data: [],
      hasMore: true,
      isLoading: true,
      isLoadingMore: false,
      totalCount: LARGE_DATASET.length,
    });

    finishFetch();
    expect(loadedData()).toEqual(LARGE_DATASET.slice(0, FETCH_PAGE_SIZE));

    act(() => {
      void selectProps.fetching?.onFetchMore?.();
    });
    expect(dataState()?.isLoadingMore).toBe(true);
    finishFetch();
    expect(loadedData()).toEqual(LARGE_DATASET.slice(0, FETCH_PAGE_SIZE * 2));
  });

  it('leaves no timer behind when it unmounts during the first fetch', () => {
    const { unmount } = render(<VirtualSelectSection />);
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('leaves no timer behind when it unmounts while loading more', () => {
    const { unmount } = render(<VirtualSelectSection />);
    finishFetch();
    expect(vi.getTimerCount()).toBe(0);

    act(() => {
      void selectProps.fetching?.onFetchMore?.();
    });
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
