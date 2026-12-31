// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

const { metaStore, wrapper } = vi.hoisted(() => ({
  metaStore: { get: vi.fn(), set: vi.fn() },
  wrapper: { current: undefined as HTMLElement | undefined },
}));

vi.mock('../contexts/TableConfig/useTableConfigContextValue.hook', () => ({
  useTableConfigContextValue: () => ({ metaStore }),
}));

vi.mock('../contexts/TableWrapper', () => ({
  useTableWrapperRef: () => wrapper,
}));

import { useMeasurePinnedPanelRoom } from './useMeasurePinnedPanelRoom.hook';

const measureAt = async (width: number) => {
  const element = document.createElement('div');
  vi.spyOn(element, 'clientWidth', 'get').mockReturnValue(width);
  wrapper.current = element;
  const { resize } = stubResizeObserver();
  renderHook(() => {
    useMeasurePinnedPanelRoom();
  });
  await act(async () => {
    await Promise.resolve();
  });
  resize();
};

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useMeasurePinnedPanelRoom', () => {
  it('stores the room of the measured width', async () => {
    metaStore.get.mockReturnValue({});
    await measureAt(390);

    expect(metaStore.set).toHaveBeenCalledWith({ pinnedPanelRoom: 0 });
  });

  it('leaves the store alone while the room stays the same', async () => {
    metaStore.get.mockReturnValue({ pinnedPanelRoom: 0 });
    await measureAt(390);

    expect(metaStore.set).not.toHaveBeenCalled();
  });
});
