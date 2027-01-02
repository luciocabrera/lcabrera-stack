// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

const {
  MockTableHeaderCell,
  MockTableRow,
  useGetPinnedColumnPartitionMock,
  useGetTableIsLoadingMock,
  useGetTableIsLoadingMoreMock,
} = vi.hoisted(() => ({
  MockTableHeaderCell: vi.fn(
    ({
      columnKey,
    }: {
      readonly columnKey: string;
      readonly isLastColumn: boolean;
    }) => <th>Col:{columnKey}</th>,
  ),
  MockTableRow: vi.fn(({ children }: { readonly children: ReactNode }) => (
    <tr>{children}</tr>
  )),
  useGetPinnedColumnPartitionMock: vi.fn(),
  useGetTableIsLoadingMock: vi.fn(),
  useGetTableIsLoadingMoreMock: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetPinnedColumnPartition: useGetPinnedColumnPartitionMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableMeasureHeadings: vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableData/data/selectors', () => ({
  useGetTableIsLoading: useGetTableIsLoadingMock,
  useGetTableIsLoadingMore: useGetTableIsLoadingMoreMock,
}));

vi.mock('../TableHeaderCell', () => ({
  TableHeaderCell: MockTableHeaderCell,
}));

vi.mock('../TableRow', () => ({
  TableRow: MockTableRow,
}));

import { TableHeader } from './TableHeader.component';

afterEach(cleanup);

describe('TableHeader', () => {
  it('renders a thead element with data-testid', () => {
    useGetTableIsLoadingMock.mockReturnValue(false);
    useGetTableIsLoadingMoreMock.mockReturnValue(false);
    const columns = [
      { key: 'name', label: 'Name' },
      { key: 'age', label: 'Age' },
    ];
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: columns,
      leftPinnedCols: [],
      rightPinnedCols: [],
    });

    render(
      <table>
        <TableHeader />
      </table>,
    );

    expect(screen.getByTestId('table-header').tagName).toBe('THEAD');
    expect(screen.getByText('Col:name').textContent).toBe('Col:name');
    expect(screen.getByText('Col:age').textContent).toBe('Col:age');
  });

  it('renders all center columns', () => {
    useGetTableIsLoadingMock.mockReturnValue(false);
    useGetTableIsLoadingMoreMock.mockReturnValue(false);
    const columns = [{ key: 'name', label: 'Name' }];
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: columns,
      leftPinnedCols: [],
      rightPinnedCols: [],
    });

    render(
      <table>
        <TableHeader />
      </table>,
    );

    expect(screen.getByText('Col:name').textContent).toBe('Col:name');
  });

  it('tells only the last column on screen that it is the last', () => {
    useGetTableIsLoadingMock.mockReturnValue(false);
    useGetTableIsLoadingMoreMock.mockReturnValue(false);
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: [{ key: 'name', label: 'Name' }],
      leftPinnedCols: [{ key: 'id', label: 'Id' }],
      rightPinnedCols: [{ key: 'age', label: 'Age' }],
    });
    MockTableHeaderCell.mockClear();

    render(
      <table>
        <TableHeader />
      </table>,
    );

    expect(
      MockTableHeaderCell.mock.calls.map(([{ columnKey, isLastColumn }]) => [
        columnKey,
        isLastColumn,
      ]),
    ).toStrictEqual([
      ['id', false],
      ['name', false],
      ['age', true],
    ]);
  });

  it('renders pinned columns', () => {
    useGetTableIsLoadingMock.mockReturnValue(false);
    useGetTableIsLoadingMoreMock.mockReturnValue(false);
    const leftCol = { key: 'id', label: 'ID' };
    const centerCols = [{ key: 'name', label: 'Name' }];
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols,
      leftPinnedCols: [leftCol],
      rightPinnedCols: [],
    });

    render(
      <table>
        <TableHeader />
      </table>,
    );

    expect(screen.getByText('Col:id').textContent).toBe('Col:id');
    expect(screen.getAllByText('Col:name')[0]?.textContent).toBe('Col:name');
  });
  it('gives the header row aria-rowindex 1, the first row of the sequence', () => {
    useGetTableIsLoadingMock.mockReturnValue(false);
    useGetTableIsLoadingMoreMock.mockReturnValue(false);
    useGetPinnedColumnPartitionMock.mockReturnValue({
      centerCols: [{ key: 'name', label: 'Name' }],
      leftPinnedCols: [],
      rightPinnedCols: [],
    });

    render(
      <table>
        <TableHeader />
      </table>,
    );

    expect(MockTableRow).toHaveBeenCalledWith(
      expect.objectContaining({ 'aria-rowindex': 1, isHeader: true }),
      undefined,
    );
  });
});
