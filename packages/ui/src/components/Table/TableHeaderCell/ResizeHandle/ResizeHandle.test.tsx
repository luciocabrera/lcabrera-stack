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
  mockOnDoubleClick,
  mockOnKeyDown,
  mockOnMouseDown,
  mockUseColumnResize,
  mockUseGetColumnWidth,
  mockUseGetNormalizedColumn,
} = vi.hoisted(() => ({
  mockOnDoubleClick: vi.fn(),
  mockOnKeyDown: vi.fn(),
  mockOnMouseDown: vi.fn(),
  mockUseColumnResize: vi.fn(),
  mockUseGetColumnWidth: vi.fn(),
  mockUseGetNormalizedColumn: vi.fn(),
}));

vi.mock('#ui/components/Table/hooks', () => ({
  useColumnResize: mockUseColumnResize,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetColumnWidth: mockUseGetColumnWidth,
  useGetNormalizedColumn: mockUseGetNormalizedColumn,
}));

import { ResizeHandle } from './ResizeHandle.component';

const renderHandle = () =>
  render(<ResizeHandle columnKey='name' columnLabel='Name' />);

const getSplitter = () =>
  screen.getByRole('separator', { name: 'Resize Name column' });

beforeEach(() => {
  mockUseGetNormalizedColumn.mockReturnValue({ maxWidth: 400, minWidth: 80 });
  mockUseGetColumnWidth.mockReturnValue(120);
  mockUseColumnResize.mockReturnValue({
    bounds: { maxWidth: 400, minWidth: 80 },
    isResizing: false,
    onDoubleClick: mockOnDoubleClick,
    onKeyDown: mockOnKeyDown,
    onMouseDown: mockOnMouseDown,
    width: 120,
  });
});

afterEach(cleanup);

describe('ResizeHandle', () => {
  it('passes the column to useColumnResize and announces what it returns', () => {
    renderHandle();

    expect(mockUseColumnResize).toHaveBeenCalledWith({
      columnKey: 'name',
      currentWidth: 120,
      isContentSized: false,
      maxWidth: 400,
      minWidth: 80,
      shouldFitHeading: false,
    });

    const splitter = getSplitter();
    expect(splitter.getAttribute('aria-orientation')).toBe('vertical');
    expect(splitter.getAttribute('aria-valuenow')).toBe('120');
    expect(splitter.getAttribute('aria-valuemin')).toBe('80');
    expect(splitter.getAttribute('aria-valuemax')).toBe('400');
    expect(splitter.getAttribute('aria-valuetext')).toBe('120 pixels');
  });

  it('resizes a column with a small maximum down to that maximum, not the default minimum', () => {
    mockUseGetNormalizedColumn.mockReturnValue({ maxWidth: 40 });
    mockUseGetColumnWidth.mockReturnValue(undefined);

    renderHandle();

    expect(mockUseColumnResize).toHaveBeenCalledWith({
      columnKey: 'name',
      currentWidth: 40,
      isContentSized: false,
      maxWidth: 40,
      minWidth: 40,
      shouldFitHeading: false,
    });
  });

  it('is not a tab stop, because the grid owns the only one', () => {
    renderHandle();

    expect(getSplitter().tabIndex).toBe(-1);
  });

  it('still accepts focus when something moves it here programmatically', () => {
    renderHandle();

    const splitter = getSplitter();
    splitter.focus();

    expect(document.activeElement).toBe(splitter);
  });

  it('spreads every handler from the hook onto the host element', () => {
    renderHandle();

    fireEvent.mouseDown(getSplitter());
    expect(mockOnMouseDown).toHaveBeenCalledTimes(1);

    fireEvent.doubleClick(getSplitter());
    expect(mockOnDoubleClick).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(getSplitter(), { key: 'ArrowRight' });
    expect(mockOnKeyDown).toHaveBeenCalledTimes(1);
  });

  it('announces the drawn width of a column without a stored one', () => {
    mockUseGetColumnWidth.mockReturnValue(undefined);
    mockUseColumnResize.mockReturnValue({
      bounds: { maxWidth: 400, minWidth: 103.4 },
      drawnWidth: 150.6,
      isResizing: false,
      width: 80,
    });

    renderHandle();

    expect(getSplitter().getAttribute('aria-valuenow')).toBe('151');
    expect(getSplitter().getAttribute('aria-valuemin')).toBe('103');
  });

  it.each([
    { isResizing: true, place: 'corner', right: '--x-right: 23.5px;' },
    { isResizing: false, place: 'corner', right: '' },
    { isResizing: true, place: 'between', right: '' },
  ] as const)(
    'stays where the pointer took it: "$right" with $place and isResizing $isResizing',
    ({ isResizing, place, right }) => {
      const computed = vi
        .spyOn(globalThis, 'getComputedStyle')
        .mockReturnValue({ right: '23.5px' } as CSSStyleDeclaration);
      mockUseColumnResize.mockReturnValue({
        bounds: { maxWidth: 400, minWidth: 80 },
        isResizing,
        onMouseDown: mockOnMouseDown,
        width: 120,
      });
      const { container } = render(
        <ResizeHandle columnKey='name' columnLabel='Name' place={place} />,
      );
      const splitter = container.firstElementChild as HTMLElement;

      fireEvent.mouseDown(splitter);
      computed.mockRestore();

      expect(splitter.getAttribute('style') ?? '').toBe(right);
    },
  );
});
