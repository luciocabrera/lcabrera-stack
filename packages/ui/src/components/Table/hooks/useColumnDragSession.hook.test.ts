// @vitest-environment jsdom

import type React from 'react';

import { act, cleanup, renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const { setColumnSizingWithoutSyncMock, syncColumnsSizingMock } = vi.hoisted(
  () => ({
    setColumnSizingWithoutSyncMock: vi.fn(),
    syncColumnsSizingMock: vi.fn(),
  }),
);

vi.mock('#ui/components/Table/contexts/TableConfig/columns/actions', () => ({
  useSetColumnSizingWithoutSync: () => setColumnSizingWithoutSyncMock,
  useSyncColumnsSizing: () => syncColumnsSizingMock,
}));

const { measureWidthsMock } = vi.hoisted(() => ({
  measureWidthsMock: vi.fn(),
}));

vi.mock('./useColumnWidthsMeasure.hook', () => ({
  useColumnWidthsMeasure: () => measureWidthsMock,
}));

import { useColumnDragSession } from './useColumnDragSession.hook';

type CreateMouseDownEventArgs = {
  readonly clientX: number;
};

type Row = { readonly name: string };

const createMouseDownEvent = ({
  clientX,
}: CreateMouseDownEventArgs): React.MouseEvent<HTMLDivElement> =>
  ({
    clientX,
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  }) as unknown as React.MouseEvent<HTMLDivElement>;

const renderSession = () =>
  renderHook(() =>
    useColumnDragSession<Row>({ columnKey: 'name', currentWidth: 200 }),
  );

const renderBoundedSession = () =>
  renderHook(() =>
    useColumnDragSession<Row>({
      columnKey: 'name',
      currentWidth: 200,
      minWidth: 100,
    }),
  );

describe('useColumnDragSession', () => {
  beforeEach(() => {
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
  });

  afterEach(() => {
    cleanup();
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    vi.unstubAllGlobals();
  });

  it('starts resizing on mouse down and writes clamped widths on mouse move', () => {
    const { result } = renderHook(() =>
      useColumnDragSession<Row>({
        columnKey: 'name',
        currentWidth: 200,
        maxWidth: 260,
        minWidth: 120,
      }),
    );

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
    });

    expect(result.current.isResizing).toBe(true);
    expect(document.body.style.cursor).toBe('col-resize');
    expect(document.body.style.userSelect).toBe('none');

    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 400 }));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledWith({
      columnKey: 'name',
      width: 260,
    });
    expect(syncColumnsSizingMock).not.toHaveBeenCalled();

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup'));
    });

    expect(result.current.isResizing).toBe(false);
    expect(syncColumnsSizingMock).toHaveBeenCalledTimes(1);
    expect(document.body.style.cursor).toBe('');
    expect(document.body.style.userSelect).toBe('');
  });

  it('persists once per gesture, not once per frame', () => {
    const { result } = renderBoundedSession();

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 200 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 250 }));
      document.dispatchEvent(new MouseEvent('mouseup'));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledTimes(3);
    expect(syncColumnsSizingMock).toHaveBeenCalledTimes(1);
  });

  it('commits the final width when the release lands in the same frame as the last move', () => {
    const pendingFrames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      pendingFrames.push(callback);

      return pendingFrames.length;
    });

    const { result } = renderBoundedSession();

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 260 }));
      document.dispatchEvent(new MouseEvent('mouseup'));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledTimes(1);
    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledWith({
      columnKey: 'name',
      width: 360,
    });
    expect(syncColumnsSizingMock).toHaveBeenCalledTimes(1);
  });

  it('does not re-write a width the last frame already applied', () => {
    const { result } = renderBoundedSession();

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 250 }));
      document.dispatchEvent(new MouseEvent('mouseup'));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledTimes(1);
    expect(syncColumnsSizingMock).toHaveBeenCalledTimes(1);
  });

  it('falls back to default min width when current width is undefined', () => {
    const { result } = renderHook(() =>
      useColumnDragSession<Row>({
        columnKey: 'name',
        currentWidth: undefined,
      }),
    );

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 80 }));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledWith({
      columnKey: 'name',
      width: 60,
    });
  });

  it('cleans up listeners and body styles on unmount while resizing', () => {
    const { result, unmount } = renderHook(() =>
      useColumnDragSession<Row>({
        columnKey: 'name',
        currentWidth: 200,
      }),
    );

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
    });

    expect(document.body.style.cursor).toBe('col-resize');
    expect(document.body.style.userSelect).toBe('none');

    unmount();

    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 400 }));

    expect(setColumnSizingWithoutSyncMock).not.toHaveBeenCalled();
    expect(document.body.style.cursor).toBe('');
    expect(document.body.style.userSelect).toBe('');
  });

  it('stops listening to document mouse moves once the drag ends', () => {
    const { result } = renderSession();

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      document.dispatchEvent(new MouseEvent('mouseup'));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 400 }));
    });

    expect(setColumnSizingWithoutSyncMock).not.toHaveBeenCalled();
  });

  it('commits nothing when the pointer never moved, so a click is not a resize', () => {
    const { result } = renderSession();

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      document.dispatchEvent(new MouseEvent('mouseup'));
    });

    expect(syncColumnsSizingMock).not.toHaveBeenCalled();
  });

  it('supersedes an in-flight session when a new drag starts', () => {
    const { result } = renderBoundedSession();

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 100 }));
      result.current.onMouseDown(createMouseDownEvent({ clientX: 200 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 150 }));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledTimes(1);
    expect(setColumnSizingWithoutSyncMock).toHaveBeenCalledWith({
      columnKey: 'name',
      width: 150,
    });
  });

  it('starts from the drawn width in a static table and holds the other columns', () => {
    const heldWidths = { day: 90, name: 240 };
    measureWidthsMock.mockReturnValue(heldWidths);
    const { result } = renderHook(() =>
      useColumnDragSession<Row>({
        columnKey: 'name',
        currentWidth: 200,
        isContentSized: true,
      }),
    );

    act(() => {
      result.current.onMouseDown(createMouseDownEvent({ clientX: 10 }));
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 50 }));
    });

    expect(setColumnSizingWithoutSyncMock).toHaveBeenLastCalledWith({
      columnKey: 'name',
      heldWidths,
      width: 280,
    });
  });
});
