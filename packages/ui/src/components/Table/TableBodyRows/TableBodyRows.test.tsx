// @vitest-environment jsdom
import type { ReactNode } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';

import { TableBodyRows } from './TableBodyRows.component';

type MockTableBodyCellProps = {
  readonly children?: ReactNode;
  readonly isLoadingState?: boolean;
  readonly label?: string;
  readonly value?: unknown;
};

const formatMockCellValue = (value: unknown): string => {
  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (value === null || value === undefined) {
    return '';
  }

  return typeof value === 'object' ? JSON.stringify(value) : '';
};

const {
  useGetColumnSizingMock,
  useGetColumnsMock,
  useGetPinnedColumnOffsetsMock,
  useGetPinnedColumnPartitionMock,
  useGetTableDataMock,
  useGetTableGroupingKeysMock,
  useGetTableToggledGroupPathsMock,
} = vi.hoisted(() => ({
  useGetColumnSizingMock: vi.fn(),
  useGetColumnsMock: vi.fn(),
  useGetPinnedColumnOffsetsMock: vi.fn(),
  useGetPinnedColumnPartitionMock: vi.fn(),
  useGetTableDataMock: vi.fn(),
  useGetTableGroupingKeysMock: vi.fn((): readonly string[] => []),
  useGetTableToggledGroupPathsMock: vi.fn(),
}));

const MockTableBodyCell = ({
  children,
  label,
  value,
}: MockTableBodyCellProps) => {
  return (
    <td>
      {children ??
        `${formatMockCellValue(label)}:${formatMockCellValue(value)}`}
    </td>
  );
};

const MockTableRow = ({
  children,
  ...rest
}: {
  readonly children: ReactNode;
}) => {
  return <tr {...rest}>{children}</tr>;
};

const MockTableGroupKeyCell = ({
  columnKey,
  groupingKeys,
  isCarried,
  summary,
}: {
  readonly columnKey: string;
  readonly groupingKeys: readonly string[];
  readonly isCarried: boolean;
  readonly summary: {
    readonly count: number;
    readonly path: readonly {
      readonly columnKey: string;
      readonly label: string;
    }[];
  };
}) => {
  const entry = summary.path.find((level) => level.columnKey === columnKey);

  if (entry === undefined) {
    return summary.path.length === 0 && groupingKeys[0] === columnKey
      ? `key:${columnKey}:grand`
      : `key:${columnKey}:absent`;
  }

  return isCarried
    ? `key:${columnKey}:carried:${entry.label}`
    : `key:${columnKey}:${entry.label}:${summary.count}`;
};

const MockTableGroupAggregate = ({
  columnKey,
}: {
  readonly columnKey: string;
}) => {
  return `agg:${columnKey}`;
};

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetColumns: useGetColumnsMock,
  useGetColumnSizing: useGetColumnSizingMock,
  useGetPinnedColumnOffsets: useGetPinnedColumnOffsetsMock,
  useGetPinnedColumnPartition: useGetPinnedColumnPartitionMock,
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook',
  () => ({ useGetColumnsSorting: () => [] }),
);

vi.mock('#ui/components/Table/TableBodyCell', () => ({
  get TableBodyCell() {
    return MockTableBodyCell;
  },
}));

vi.mock('#ui/components/Table/TableRow', () => ({
  get TableRow() {
    return MockTableRow;
  },
}));

vi.mock('#ui/components/Table/TableGroupKeyCell', () => ({
  get TableGroupKeyCell() {
    return MockTableGroupKeyCell;
  },
}));

vi.mock('#ui/components/Table/TableGroupAggregate', () => ({
  get TableGroupAggregate() {
    return MockTableGroupAggregate;
  },
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableIsStriped: () => true,
  useGetTableLocale: () => 'en-US',
  useGetTableMeasureHeadings: vi.fn(),
  useGetTableRowHeight: () => 32,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/grouping/selectors', () => ({
  useGetTableGroupingKeys: useGetTableGroupingKeysMock,
  useGetTableGroupingPeriods: () => ({}),
}));

vi.mock('../contexts/TableData/data/selectors', () => ({
  useGetTableData: useGetTableDataMock,
}));

// Only the store read is stubbed here. `useTableGroupTree` and the tree
// derivation under it run for real, so what this suite renders is what a
// collapse actually produces rather than a hand-written row list (ADR-067).
vi.mock(
  '#ui/components/Table/contexts/TableConfig/expansion/selectors',
  () => ({
    useGetTableCanDrillGroups: () => false,
    useGetTableDefaultGroupFold: () => 'expanded',
    useGetTableHasSingleRowSubtotals: () => undefined,
    useGetTableToggledGroupPaths: useGetTableToggledGroupPathsMock,
  }),
);

const setupDefaultMocks = () => {
  useGetPinnedColumnPartitionMock.mockReturnValue({
    centerCols: [
      { key: 'name', label: 'Name' },
      { key: 'amount', label: 'Amount' },
    ],
    leftPinnedCols: [],
    rightPinnedCols: [],
  });
  useGetColumnsMock.mockReturnValue([
    { key: 'name', label: 'Name' },
    { key: 'amount', label: 'Amount' },
  ]);
  useGetColumnSizingMock.mockReturnValue({});
  useGetPinnedColumnOffsetsMock.mockReturnValue({});
  useGetTableToggledGroupPathsMock.mockReturnValue(new Set<string>());
  useGetTableGroupingKeysMock.mockReturnValue([]);
  useGetTableDataMock.mockReturnValue([
    { amount: 10, name: 'A' },
    { amount: 20, name: 'B' },
    { amount: 30, name: 'C' },
  ]);
};

const setupGroupedMocks = () => {
  setupDefaultMocks();
  useGetTableGroupingKeysMock.mockReturnValue(['name']);
  useGetPinnedColumnPartitionMock.mockReturnValue({
    centerCols: [{ key: 'amount', label: 'Amount' }],
    leftPinnedCols: [{ key: 'name', label: 'Name' }],
    rightPinnedCols: [],
  });
};

type GroupRowArgs = {
  readonly count: number;
  readonly isSubtotal?: boolean;
  readonly path: readonly unknown[];
};

type TableRowsArgs = {
  readonly endIndex: number;
  readonly startIndex?: number;
};

const namePart = (name: string) => ({
  columnKey: 'name',
  label: name,
  value: name,
});

const amountPart = (amount: number) => ({
  columnKey: 'amount',
  label: String(amount),
  value: amount,
});

const groupRow = ({ count, isSubtotal = false, path }: GroupRowArgs) => ({
  [TABLE_GROUP_ROW_FIELD]: { aggregates: [], count, isSubtotal, path },
});

const tableRows = ({ endIndex, startIndex = 0 }: TableRowsArgs) => (
  <table>
    <tbody>
      <TableBodyRows
        endIndex={endIndex}
        isLoadingState={false}
        startIndex={startIndex}
      />
    </tbody>
  </table>
);

const cellTexts = (row: Element | undefined) =>
  [...(row?.querySelectorAll('td') ?? [])].map((cell) => cell.textContent);

const setupTwoLevelMocks = () => {
  setupGroupedMocks();
  useGetTableGroupingKeysMock.mockReturnValue(['name', 'amount']);
  useGetPinnedColumnPartitionMock.mockReturnValue({
    centerCols: [],
    leftPinnedCols: [
      { key: 'name', label: 'Name' },
      { key: 'amount', label: 'Amount' },
    ],
    rightPinnedCols: [],
  });
  useGetTableDataMock.mockReturnValue([
    groupRow({ count: 1, path: [namePart('A'), amountPart(10)] }),
    groupRow({ count: 1, path: [namePart('A'), amountPart(20)] }),
  ]);
};

describe('TableBodyRows', () => {
  afterEach(cleanup);

  it('renders visible rows from startIndex to endIndex', () => {
    setupDefaultMocks();

    render(tableRows({ endIndex: 2 }));

    expect(screen.getByText('Name:A').textContent).toBe('Name:A');
    expect(screen.getByText('Amount:10').textContent).toBe('Amount:10');
    expect(screen.getByText('Name:B').textContent).toBe('Name:B');
    expect(screen.queryByText('Name:C')).toBeNull();
  });

  it('uses custom column render when provided', () => {
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: [
        {
          key: 'name',
          label: 'Name',
          render: (row: Record<string, unknown>) =>
            `custom:${formatMockCellValue(row.name)}`,
        },
      ],
      leftPinnedCols: [],
      rightPinnedCols: [],
    });
    useGetColumnsMock.mockReturnValue([{ key: 'name', label: 'Name' }]);
    useGetColumnSizingMock.mockReturnValue({});
    useGetPinnedColumnOffsetsMock.mockReturnValue({});
    useGetTableDataMock.mockReturnValue([{ name: 'Z' }]);

    render(tableRows({ endIndex: 1 }));

    expect(screen.getByText('custom:Z').textContent).toBe('custom:Z');
  });

  it('renders cells for pinned and center column groups', () => {
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: [{ key: 'name', label: 'Name' }],
      leftPinnedCols: [{ key: 'id', label: 'ID' }],
      rightPinnedCols: [{ key: 'status', label: 'Status' }],
    });
    useGetColumnsMock.mockReturnValue([
      { isPrimaryKey: true, key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'status', label: 'Status' },
    ]);
    useGetColumnSizingMock.mockReturnValue({});
    useGetPinnedColumnOffsetsMock.mockReturnValue({});
    useGetTableDataMock.mockReturnValue([
      { id: 1, name: 'A', status: 'active' },
    ]);

    render(tableRows({ endIndex: 1 }));

    expect(screen.getByText('ID:1')).toBeTruthy();
    expect(screen.getByText('Name:A')).toBeTruthy();
    expect(screen.getByText('Status:active')).toBeTruthy();
  });

  it('keys rows by primary-key identity, so a reorder moves the row node', () => {
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: [{ key: 'name', label: 'Name' }],
      leftPinnedCols: [],
      rightPinnedCols: [],
    });
    useGetColumnsMock.mockReturnValue([
      { isPrimaryKey: true, key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
    ]);
    useGetColumnSizingMock.mockReturnValue({});
    useGetPinnedColumnOffsetsMock.mockReturnValue({});
    useGetTableDataMock.mockReturnValue([
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
    ]);

    const { container, rerender } = render(tableRows({ endIndex: 2 }));

    const rowNodeForA = container.querySelector('tr');

    expect(rowNodeForA?.textContent).toBe('Name:A');

    useGetTableDataMock.mockReturnValue([
      { id: 2, name: 'B' },
      { id: 1, name: 'A' },
    ]);

    rerender(tableRows({ endIndex: 2 }));

    const reorderedRowNodes = container.querySelectorAll('tr');

    expect(reorderedRowNodes).toHaveLength(2);
    expect(reorderedRowNodes[1]?.textContent).toBe('Name:A');
    expect(reorderedRowNodes[1]).toBe(rowNodeForA);
  });

  it("renders a group row as a full row of cells, each key's value in its own column", () => {
    setupGroupedMocks();
    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 3, path: [namePart('A')] }),
    ]);

    render(tableRows({ endIndex: 1 }));

    expect(cellTexts(screen.getByRole('row'))).toStrictEqual([
      'key:name:A:3',
      'agg:amount',
    ]);
  });

  it('carries an ancestor rather than repeating it down a run of siblings', () => {
    setupTwoLevelMocks();

    const { container } = render(tableRows({ endIndex: 2 }));

    const rows = [...container.querySelectorAll('tr')];

    expect(cellTexts(rows[0])).toStrictEqual([
      'key:name:A:1',
      'key:amount:10:1',
    ]);
    expect(cellTexts(rows[1])).toStrictEqual([
      'key:name:carried:A',
      'key:amount:20:1',
    ]);
  });

  it('refills a carried level at the top of the rendered window', () => {
    setupTwoLevelMocks();

    render(tableRows({ endIndex: 2, startIndex: 1 }));

    expect(cellTexts(screen.getByRole('row'))).toStrictEqual([
      'key:name:A:1',
      'key:amount:20:1',
    ]);
  });

  it('marks a group row so a grouped body is recognisable in the DOM', () => {
    setupGroupedMocks();
    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 3, path: [namePart('A')] }),
      { amount: 10, name: 'A' },
    ]);

    render(tableRows({ endIndex: 2 }));

    expect(screen.getAllByTestId('table-group-header-row')).toHaveLength(1);
  });

  it('blanks a grouped-by column on a detail row, leaving the ungrouped ones', () => {
    setupGroupedMocks();
    useGetTableDataMock.mockReturnValue([{ amount: 10, name: 'A' }]);

    render(tableRows({ endIndex: 1 }));

    expect(screen.queryByText('Name:A')).toBeNull();
    expect(screen.getByText('Amount:10')).toBeTruthy();
  });

  it('renders group and detail rows from one result, by row rather than by mode', () => {
    setupGroupedMocks();
    useGetTableGroupingKeysMock.mockReturnValue([]);
    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 1, path: [namePart('A')] }),
      { amount: 10, name: 'A' },
    ]);

    const { container } = render(tableRows({ endIndex: 2 }));

    expect(container.querySelectorAll('tr')).toHaveLength(2);
    expect(screen.getAllByTestId('table-group-header-row')).toHaveLength(1);
    expect(screen.getByText('agg:name')).toBeTruthy();
    expect(screen.getByText('Name:A')).toBeTruthy();
  });

  it('emits exactly one row per data row under grouping, which is what the window math counts', () => {
    setupGroupedMocks();
    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 2, path: [namePart('A')] }),
      groupRow({ count: 5, path: [namePart('B')] }),
      groupRow({ count: 1, path: [namePart('C')] }),
    ]);

    const { container } = render(tableRows({ endIndex: 3 }));

    expect(container.querySelectorAll('tr')).toHaveLength(3);
  });

  it('keys group rows by their own values, so a reorder moves the group node', () => {
    setupGroupedMocks();
    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 2, path: [namePart('A')] }),
      groupRow({ count: 5, path: [namePart('B')] }),
    ]);

    const { container, rerender } = render(tableRows({ endIndex: 2 }));

    const groupNodeForA = container.querySelector('tr');

    expect(groupNodeForA?.textContent).toContain('key:name:A:2');

    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 5, path: [namePart('B')] }),
      groupRow({ count: 2, path: [namePart('A')] }),
    ]);

    rerender(tableRows({ endIndex: 2 }));

    const reordered = container.querySelectorAll('tr');

    expect(reordered[1]?.textContent).toContain('key:name:A:2');
    expect(reordered[1]).toBe(groupNodeForA);
  });

  it('places the grand total on the first key that has a column', () => {
    setupGroupedMocks();
    useGetTableGroupingKeysMock.mockReturnValue(['not_a_column', 'name']);
    useGetTableDataMock.mockReturnValue([
      groupRow({ count: 9, isSubtotal: true, path: [] }),
    ]);

    render(tableRows({ endIndex: 1 }));

    expect(cellTexts(screen.getByRole('row'))).toStrictEqual([
      'key:name:grand',
      'agg:amount',
    ]);
  });
});
