// @vitest-environment jsdom
import type { RefObject } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableBody } from './TableBody.component';

const {
  useGetIsTableGridTabStopMock,
  useGetPinnedColumnPartitionMock,
  useGetTableIsLoadingMock,
  useGetTableIsLoadingMoreMock,
  useGetTableOverscanMock,
  useGetTableRowHeightMock,
  useGetTableTotalLoadedRowsMock,
  useTableGroupTreeMock,
  useVirtualizationMock,
} = vi.hoisted(() => ({
  useGetIsTableGridTabStopMock: vi.fn(),
  useGetPinnedColumnPartitionMock: vi.fn(),
  useGetTableIsLoadingMock: vi.fn(),
  useGetTableIsLoadingMoreMock: vi.fn(),
  useGetTableOverscanMock: vi.fn(),
  useGetTableRowHeightMock: vi.fn(),
  useGetTableTotalLoadedRowsMock: vi.fn(),
  useTableGroupTreeMock: vi.fn(),
  useVirtualizationMock: vi.fn(),
}));

type MockSpacerRowProps = {
  readonly colSpan: number;
  readonly height: number;
};

type MockTableBodyRowsProps = {
  readonly endIndex: number;
  readonly isLoadingState: boolean;
  readonly startIndex: number;
};

const MockSpacerRow = ({ colSpan, height }: MockSpacerRowProps) => {
  return (
    <tr data-height={height} data-testid='spacer-row'>
      <td colSpan={colSpan} />
    </tr>
  );
};

const MockTableBodyRows = ({
  endIndex,
  isLoadingState,
  startIndex,
}: MockTableBodyRowsProps) => {
  return (
    <tr
      data-end-index={endIndex}
      data-is-loading={isLoadingState}
      data-start-index={startIndex}
      data-testid='table-body-rows'
    >
      <td>rows</td>
    </tr>
  );
};

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetPinnedColumnPartition: useGetPinnedColumnPartitionMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableOverscan: useGetTableOverscanMock,
  useGetTableRowHeight: useGetTableRowHeightMock,
}));

vi.mock('#ui/components/Table/contexts/TableFocus/focus/selectors', () => ({
  useGetIsTableGridTabStop: useGetIsTableGridTabStopMock,
}));

vi.mock('#ui/components/Table/SpacerRow', () => ({
  get SpacerRow() {
    return MockSpacerRow;
  },
}));

vi.mock('#ui/components/Table/TableBodyRows', () => ({
  get TableBodyRows() {
    return MockTableBodyRows;
  },
}));

vi.mock('#ui/components/Table/TableEmptyState', () => ({
  TableEmptyState: () => (
    <tr data-testid='table-empty-state'>
      <td>empty</td>
    </tr>
  ),
}));

vi.mock('#ui/components/Table/hooks', () => ({
  useTableGroupTree: useTableGroupTreeMock,
}));

vi.mock('#ui/hooks', () => ({
  useVirtualization: useVirtualizationMock,
}));

vi.mock('../contexts/TableData/data/selectors', () => ({
  useGetTableIsLoading: useGetTableIsLoadingMock,
  useGetTableIsLoadingMore: useGetTableIsLoadingMoreMock,
  useGetTableTotalLoadedRows: useGetTableTotalLoadedRowsMock,
}));

const setupDefaultMocks = () => {
  useGetIsTableGridTabStopMock.mockReturnValue(true);
  useGetTableIsLoadingMock.mockReturnValue(false);
  useGetTableIsLoadingMoreMock.mockReturnValue(false);
  useGetTableTotalLoadedRowsMock.mockReturnValue(3);
  useTableGroupTreeMock.mockReturnValue({
    isTreeGrid: false,
    rowMeta: undefined,
    rows: [{}, {}, {}],
  });
  useGetPinnedColumnPartitionMock.mockReturnValue({
    centerCols: [
      { key: 'name', label: 'Name' },
      { key: 'amount', label: 'Amount' },
    ],
    leftPinnedCols: [],
    rightPinnedCols: [],
  });
  useGetTableOverscanMock.mockReturnValue(3);
  useGetTableRowHeightMock.mockReturnValue(44);
};

describe('TableBody', () => {
  afterEach(cleanup);

  it('delegates row rendering to TableBodyRows with correct props', () => {
    setupDefaultMocks();
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 50,
      endIndex: 2,
      offsetY: 0,
      startIndex: 0,
      totalHeight: 500,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    const bodyRows = screen.getByTestId('table-body-rows');
    expect(bodyRows.dataset.startIndex).toBe('0');
    expect(bodyRows.dataset.endIndex).toBe('2');
    expect(bodyRows.dataset.isLoading).toBe('false');
  });

  it('passes isLoadingState as true when loading or loading more', () => {
    setupDefaultMocks();
    useGetTableIsLoadingMoreMock.mockReturnValue(true);
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 0,
      endIndex: 3,
      offsetY: 0,
      startIndex: 0,
      totalHeight: 132,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    const bodyRows = screen.getByTestId('table-body-rows');
    expect(bodyRows.dataset.isLoading).toBe('true');
  });

  it('renders spacer rows for virtual offset positioning', () => {
    setupDefaultMocks();
    useGetTableTotalLoadedRowsMock.mockReturnValue(4);
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 400,
      endIndex: 4,
      offsetY: 80,
      startIndex: 2,
      totalHeight: 800,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    const spacers = screen.getAllByTestId('spacer-row');
    expect(spacers).toHaveLength(2);
    expect(spacers[0]?.dataset.height).toBe('80');
    expect(spacers[1]?.dataset.height).toBe('400');
  });

  it('sizes the window from the rows a collapse leaves standing, not the loaded count', () => {
    setupDefaultMocks();
    useGetTableTotalLoadedRowsMock.mockReturnValue(42);
    useTableGroupTreeMock.mockReturnValue({
      isTreeGrid: true,
      rowMeta: [],
      rows: Array.from({ length: 7 }, () => ({})),
    });
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 0,
      endIndex: 7,
      offsetY: 0,
      startIndex: 0,
      totalHeight: 308,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    expect(useVirtualizationMock).toHaveBeenCalledWith(
      expect.objectContaining({ totalItems: 7 }),
    );
  });

  it('renders the empty state when there are no rows and not loading', () => {
    setupDefaultMocks();
    useGetTableTotalLoadedRowsMock.mockReturnValue(0);
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 0,
      endIndex: 0,
      offsetY: 0,
      startIndex: 0,
      totalHeight: 0,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    expect(screen.getByTestId('table-empty-state')).not.toBeNull();
    expect(screen.queryByTestId('table-body-rows')).toBeNull();
  });

  it('does not render the empty state while loading with no rows', () => {
    setupDefaultMocks();
    useGetTableTotalLoadedRowsMock.mockReturnValue(0);
    useGetTableIsLoadingMock.mockReturnValue(true);
    useTableGroupTreeMock.mockReturnValue({
      isTreeGrid: false,
      rowMeta: undefined,
      rows: [],
    });
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 0,
      endIndex: 0,
      offsetY: 0,
      startIndex: 0,
      totalHeight: 0,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    expect(screen.queryByTestId('table-empty-state')).toBeNull();
    expect(screen.getByTestId('table-body-rows')).not.toBeNull();
    expect(screen.getByTestId('table-body').tabIndex).toBe(-1);
  });
  it('declares role=rowgroup on the populated body, whose display: grid removed it', () => {
    setupDefaultMocks();

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    expect(screen.getByTestId('table-body').getAttribute('role')).toBe(
      'rowgroup',
    );
  });

  it('leaves the empty body its implicit rowgroup instead of restating it', () => {
    setupDefaultMocks();
    useGetTableTotalLoadedRowsMock.mockReturnValue(0);
    useVirtualizationMock.mockReturnValue({
      bottomSpacerHeight: 0,
      endIndex: 0,
      offsetY: 0,
      startIndex: 0,
      totalHeight: 0,
    });

    const tableContainerRef = {
      current: document.createElement('div'),
    } as RefObject<HTMLDivElement | null>;

    render(
      <table>
        <TableBody tableContainerRef={tableContainerRef} />
      </table>,
    );

    expect(screen.getByTestId('table-empty-state')).not.toBeNull();
    expect(screen.getByTestId('table-body').getAttribute('role')).toBeNull();
  });
});
