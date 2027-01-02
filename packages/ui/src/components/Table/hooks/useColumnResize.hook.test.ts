// @vitest-environment jsdom

import type React from 'react';

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const {
  mockKeepHandleInView,
  mockMeasureWidths,
  mockOnMouseDown,
  mockResetColumnSizing,
  mockSetColumnSizing,
  mockUseColumnDragSession,
} = vi.hoisted(() => ({
  mockKeepHandleInView: vi.fn(),
  mockMeasureWidths: vi.fn(),
  mockOnMouseDown: vi.fn(),
  mockResetColumnSizing: vi.fn(),
  mockSetColumnSizing: vi.fn(),
  mockUseColumnDragSession: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/actions', () => ({
  useSetColumnSizing: () => mockSetColumnSizing,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/columns/actions/useResetColumnSizing.hook',
  () => ({ useResetColumnSizing: () => mockResetColumnSizing }),
);

vi.mock('./useColumnWidthsMeasure.hook', () => ({
  useColumnWidthsMeasure: () => mockMeasureWidths,
}));

vi.mock('./utils/keepHandleInView.util', () => ({
  keepHandleInView: mockKeepHandleInView,
}));

vi.mock('./useColumnDragSession.hook', () => ({
  useColumnDragSession: mockUseColumnDragSession,
}));

import { useColumnResize } from './useColumnResize.hook';

type CreateKeyEventArgs = {
  readonly key: string;
  readonly shiftKey?: boolean;
};

type Row = { readonly name: string };

const createKeyEvent = ({ key, shiftKey = false }: CreateKeyEventArgs) =>
  ({
    currentTarget: document.createElement('div'),
    key,
    preventDefault: vi.fn(),
    shiftKey,
    stopPropagation: vi.fn(),
  }) as unknown as React.KeyboardEvent<HTMLElement>;

const createMouseEvent = () =>
  ({
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  }) as unknown as React.MouseEvent<HTMLElement>;

const renderResize = (args?: {
  readonly currentWidth?: number;
  readonly isContentSized?: boolean;
}) =>
  renderHook(() =>
    useColumnResize<Row>({
      columnKey: 'name',
      currentWidth: 120,
      maxWidth: 400,
      minWidth: 80,
      ...args,
    }),
  );

beforeEach(() => {
  mockUseColumnDragSession.mockReturnValue({
    isResizing: false,
    onMouseDown: mockOnMouseDown,
  });
});

describe('useColumnResize', () => {
  it('exposes the width and resolved bounds a splitter has to announce', () => {
    const { result } = renderResize();

    expect(result.current.width).toBe(120);
    expect(result.current.bounds).toEqual({ maxWidth: 400, minWidth: 80 });
  });

  it('falls back to the min bound when the column has no width yet', () => {
    const { result } = renderResize({ currentWidth: undefined });

    expect(result.current.width).toBe(80);
  });

  it('hands the pointer gesture to the drag session untouched', () => {
    const { result } = renderResize();

    expect(mockUseColumnDragSession).toHaveBeenCalledWith({
      columnKey: 'name',
      currentWidth: 120,
      maxWidth: 400,
      minWidth: 80,
    });
    expect(result.current.onMouseDown).toBe(mockOnMouseDown);
  });

  it('reports the drag session isResizing flag', () => {
    mockUseColumnDragSession.mockReturnValue({
      isResizing: true,
      onMouseDown: mockOnMouseDown,
    });

    expect(renderResize().result.current.isResizing).toBe(true);
  });

  it('resets the width on double-click', () => {
    const { result } = renderResize();

    act(() => {
      result.current.onDoubleClick(createMouseEvent());
    });

    expect(mockSetColumnSizing).toHaveBeenCalledWith({
      columnKey: 'name',
      width: undefined,
    });
  });

  it('steps the width with the arrow keys, coarser while shift is held', () => {
    const { result } = renderResize();

    act(() => {
      result.current.onKeyDown(createKeyEvent({ key: 'ArrowRight' }));
    });

    expect(mockSetColumnSizing).toHaveBeenCalledWith({
      columnKey: 'name',
      width: 128,
    });

    act(() => {
      result.current.onKeyDown(
        createKeyEvent({ key: 'ArrowRight', shiftKey: true }),
      );
    });

    expect(mockSetColumnSizing).toHaveBeenLastCalledWith({
      columnKey: 'name',
      width: 160,
    });
  });

  it('jumps to the bounds on Home and End', () => {
    const { result } = renderResize();

    act(() => {
      result.current.onKeyDown(createKeyEvent({ key: 'End' }));
    });

    expect(mockSetColumnSizing).toHaveBeenLastCalledWith({
      columnKey: 'name',
      width: 400,
    });

    act(() => {
      result.current.onKeyDown(createKeyEvent({ key: 'Home' }));
    });

    expect(mockSetColumnSizing).toHaveBeenLastCalledWith({
      columnKey: 'name',
      width: 80,
    });
  });

  it('resets the width on Enter', () => {
    const { result } = renderResize();

    act(() => {
      result.current.onKeyDown(createKeyEvent({ key: 'Enter' }));
    });

    expect(mockSetColumnSizing).toHaveBeenCalledWith({
      columnKey: 'name',
      width: undefined,
    });
  });

  it('leaves a key it does not own alone, without swallowing the event', () => {
    const { result } = renderResize();
    const preventDefault = vi.fn();
    const stopPropagation = vi.fn();

    act(() => {
      result.current.onKeyDown({
        key: 'ArrowDown',
        preventDefault,
        shiftKey: false,
        stopPropagation,
      } as unknown as React.KeyboardEvent<HTMLElement>);
    });

    expect(mockSetColumnSizing).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
    expect(stopPropagation).not.toHaveBeenCalled();
  });

  it('holds every drawn width when a key resizes a column of a static table', () => {
    const heldWidths = { day: 90, name: 200 };
    mockMeasureWidths.mockReturnValue(heldWidths);
    const { result } = renderResize({ isContentSized: true });

    act(() => {
      result.current.onKeyDown(createKeyEvent({ key: 'ArrowRight' }));
    });

    expect(mockSetColumnSizing).toHaveBeenLastCalledWith({
      columnKey: 'name',
      heldWidths,
      width: 208,
    });
  });

  it('measures the first widths when a column of a static table is reset', () => {
    mockSetColumnSizing.mockClear();
    const { result } = renderResize({ isContentSized: true });

    act(() => {
      result.current.onDoubleClick(createMouseEvent());
    });

    expect(mockResetColumnSizing).toHaveBeenLastCalledWith({
      columnKey: 'name',
      measureWidths: expect.any(Function),
    });
    expect(mockSetColumnSizing).not.toHaveBeenCalled();
  });

  it('announces the first width of a static column after a reset', () => {
    mockMeasureWidths.mockReturnValue({ name: 260 });
    const { result } = renderResize({ isContentSized: true });

    act(() => {
      result.current.onDoubleClick(createMouseEvent());
    });
    act(() => {
      mockResetColumnSizing.mock.lastCall?.[0].measureWidths();
    });

    expect(result.current.drawnWidth).toBe(260);
  });

  it('announces the drawn width of a static column once its handle has the focus', () => {
    mockMeasureWidths.mockReturnValue({ name: 200 });
    const { result } = renderResize({ isContentSized: true });

    expect(result.current.drawnWidth).toBeUndefined();
    act(() => {
      result.current.onFocus({
        currentTarget: document.createElement('div'),
      } as unknown as React.FocusEvent<HTMLElement>);
    });

    expect(result.current.drawnWidth).toBe(200);
    expect(result.current.bounds).toEqual({ maxWidth: 400, minWidth: 80 });
  });

  it('measures nothing in the virtual layout', () => {
    mockMeasureWidths.mockClear();
    const { result } = renderResize();

    act(() => {
      result.current.onFocus({} as React.FocusEvent<HTMLElement>);
    });

    expect(mockMeasureWidths).not.toHaveBeenCalled();
    expect(result.current.drawnWidth).toBeUndefined();
  });

  it.each([
    { calls: 1, isContentSized: true, key: 'ArrowRight' },
    { calls: 1, isContentSized: true, key: 'Enter' },
    { calls: 0, isContentSized: true, key: 'ArrowDown' },
    { calls: 0, isContentSized: false, key: 'ArrowRight' },
  ])(
    'keeps the handle in view $calls times after $key with isContentSized $isContentSized',
    ({ calls, isContentSized, key }) => {
      mockKeepHandleInView.mockClear();
      mockMeasureWidths.mockReturnValue({ name: 200 });
      const { result } = renderResize({ isContentSized });

      act(() => {
        result.current.onKeyDown(createKeyEvent({ key }));
      });

      expect(mockKeepHandleInView).toHaveBeenCalledTimes(calls);
    },
  );
});
