// @vitest-environment jsdom
import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const {
  clearGroupingMock,
  NO_COLUMN_FILTERS,
  revalidateMock,
  useClearTableGroupingMock,
  useElementSizeMock,
  useGetNormalizedColumnMock,
  useGetPinnedColumnPartitionMock,
  useGetTableDataErrorMock,
  useGetTableGroupingKeysMock,
  useGetTableTitleSingularMock,
  useResizeObserverMock,
  useTableContainerRefMock,
} = vi.hoisted(() => ({
  clearGroupingMock: vi.fn(),
  NO_COLUMN_FILTERS: {},
  revalidateMock: vi.fn(),
  useClearTableGroupingMock: vi.fn(),
  useElementSizeMock: vi.fn(),
  useGetNormalizedColumnMock: vi.fn(),
  useGetPinnedColumnPartitionMock: vi.fn(),
  useGetTableDataErrorMock: vi.fn(),
  useGetTableGroupingKeysMock: vi.fn(),
  useGetTableTitleSingularMock: vi.fn(),
  useResizeObserverMock: vi.fn(),
  useTableContainerRefMock: vi.fn(),
}));

vi.mock('react-router', () => ({
  useRevalidator: () => ({ revalidate: revalidateMock }),
}));

vi.mock('#ui/components/Button', async () => {
  const { MockButton } = await import('#ui/utils/tests/createMockButton.util');

  return { Button: MockButton };
});

vi.mock('#ui/components/Icons', () => ({
  NoDataDescriptive: () => <svg data-testid='no-data-icon' />,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/selectors', () => ({
  useGetColumnFilters: () => NO_COLUMN_FILTERS,
  useGetColumns: () => [],
  useGetNormalizedColumn: useGetNormalizedColumnMock,
  useGetPinnedColumnPartition: useGetPinnedColumnPartitionMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/actions', () => ({
  useClearColumnFilters: () => vi.fn(),
}));

vi.mock('#ui/components/Table/contexts/TableConfig/grouping/actions', () => ({
  useClearTableGrouping: useClearTableGroupingMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/grouping/selectors', () => ({
  useGetTableGroupingKeys: useGetTableGroupingKeysMock,
}));

vi.mock('#ui/components/Table/contexts/TableConfig/meta/selectors', () => ({
  useGetTableTitleSingular: useGetTableTitleSingularMock,
}));

vi.mock('#ui/components/Table/contexts/TableData/data/selectors', () => ({
  useGetTableDataError: useGetTableDataErrorMock,
  useGetTableIsLoading: () => false,
}));

vi.mock('#ui/components/Table/contexts/TableWrapper', () => ({
  useTableContainerRef: useTableContainerRefMock,
  useTableWrapperRef: () => ({ current: null }),
}));

vi.mock('#ui/hooks', () => ({
  useElementSize: useElementSizeMock,
  useResizeObserver: useResizeObserverMock,
}));

import { TablePersistenceContext } from '#ui/components/Table/contexts/TableConfig/TablePersistenceContext.context';

import { TableEmptyState } from './TableEmptyState.component';

const REFUSAL_MESSAGE =
  'Column "total_amount" is not a legal group key: too-many-distinct.';

const LOAD_FAILURE = { kind: 'db-failed', message: 'The read failed.' };

const ROUTE_PERSISTENCE = {
  columnSizing: vi.fn(),
  tableSearch: vi.fn(),
  tableSearchChange: vi.fn(),
  tableState: vi.fn(),
  uiFlags: vi.fn(),
};

const renderInTable = (ui: ReactNode) =>
  render(
    <TablePersistenceContext value={ROUTE_PERSISTENCE}>
      <table>
        <tbody>{ui}</tbody>
      </table>
    </TablePersistenceContext>,
  );

beforeEach(() => {
  useGetPinnedColumnPartitionMock.mockReturnValue({
    centerCols: [{ key: 'name' }, { key: 'amount' }],
    leftPinnedCols: [{ key: 'id' }],
    rightPinnedCols: [],
  });
  useElementSizeMock.mockReturnValue({ height: 0, width: 0 });
  useGetNormalizedColumnMock.mockReturnValue(undefined);
  useGetTableDataErrorMock.mockReturnValue(undefined);
  useGetTableGroupingKeysMock.mockReturnValue([]);
  useGetTableTitleSingularMock.mockReturnValue('Order');
  useClearTableGroupingMock.mockReturnValue(clearGroupingMock);
  useTableContainerRefMock.mockReturnValue(createRef<HTMLDivElement>());
});

afterEach(() => {
  cleanup();
  clearGroupingMock.mockReset();
  revalidateMock.mockReset();
});

describe('TableEmptyState', () => {
  it('renders the table-config singular title, default message and illustration', () => {
    renderInTable(<TableEmptyState />);

    expect(screen.getByRole('heading').textContent).toBe('Order');
    expect(screen.getByTestId('no-data-icon')).not.toBeNull();
    expect(
      screen.getByText(/No records match the current view/),
    ).not.toBeNull();
  });

  it('reflects the meta store title in the heading', () => {
    useGetTableTitleSingularMock.mockReturnValue('Enterprise Order');

    renderInTable(<TableEmptyState />);

    expect(screen.getByRole('heading').textContent).toBe('Enterprise Order');
  });

  it('spans every visible column via colSpan', () => {
    const { container } = renderInTable(<TableEmptyState />);

    expect(container.querySelector('td')?.getAttribute('colspan')).toBe('3');
  });

  it('observes the sticky header height via useResizeObserver', () => {
    renderInTable(<TableEmptyState />);

    expect(useResizeObserverMock).toHaveBeenCalledWith(
      expect.objectContaining({
        getTarget: expect.any(Function),
        onMeasure: expect.any(Function),
      }),
    );
  });

  it('offers no button when nothing failed and nothing is filtered', () => {
    renderInTable(<TableEmptyState />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('revalidates the route when Retry is clicked after a failed load', () => {
    useGetTableDataErrorMock.mockReturnValue(LOAD_FAILURE);
    renderInTable(<TableEmptyState />);

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(revalidateMock).toHaveBeenCalledTimes(1);
  });

  it('offers no Retry when no route-level layout supplied the rows', () => {
    useGetTableDataErrorMock.mockReturnValue(LOAD_FAILURE);
    render(
      <table>
        <tbody>
          <TableEmptyState />
        </tbody>
      </table>,
    );

    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });

  describe('when the read was refused rather than empty', () => {
    beforeEach(() => {
      useGetTableDataErrorMock.mockReturnValue({
        column: 'total_amount',
        kind: 'grouping-refused',
        message: REFUSAL_MESSAGE,
        reason: 'column-not-groupable',
      });
      useGetTableGroupingKeysMock.mockReturnValue(['total_amount']);
      useGetNormalizedColumnMock.mockReturnValue({
        key: 'total_amount',
        label: 'Total Amount',
      });
    });

    it('says the grouping was refused, naming the column as the header labels it', () => {
      renderInTable(<TableEmptyState />);

      expect(screen.getByRole('heading').textContent).toBe(
        'Grouping by Total Amount was refused',
      );
      expect(screen.getByText(REFUSAL_MESSAGE)).not.toBeNull();
    });

    it('drops the no-data message, which would explain the wrong thing', () => {
      renderInTable(<TableEmptyState />);

      expect(
        screen.queryByText(/No records match the current view/),
      ).toBeNull();
    });

    it('offers clearing the grouping instead of a retry that would be refused again', () => {
      renderInTable(<TableEmptyState />);

      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: 'Clear grouping' }));

      expect(clearGroupingMock).toHaveBeenCalledTimes(1);
      expect(revalidateMock).not.toHaveBeenCalled();
    });

    it('falls back to the raw column key when no column carries that label', () => {
      useGetNormalizedColumnMock.mockReturnValue(undefined);

      renderInTable(<TableEmptyState />);

      expect(screen.getByRole('heading').textContent).toBe(
        'Grouping by total_amount was refused',
      );
    });

    it('keeps the retry offer for a refusal with nothing grouped to clear', () => {
      useGetTableGroupingKeysMock.mockReturnValue([]);

      renderInTable(<TableEmptyState />);

      expect(screen.getByRole('button', { name: 'Retry' })).not.toBeNull();
    });

    it('titles a refusal of an unlisted column, which arrives naming none, and still offers to clear', () => {
      useGetTableDataErrorMock.mockReturnValue({
        kind: 'grouping-refused',
        message:
          "The request named a column this grouped read cannot resolve: one the read does not allow, one the table's catalogue does not describe, or a granularity for a column that is not a group key.",
        reason: 'unknown-column',
      });
      useGetNormalizedColumnMock.mockReturnValue(undefined);

      renderInTable(<TableEmptyState />);

      expect(screen.getByRole('heading').textContent).toBe(
        'This grouping was refused',
      );
      expect(
        screen.getByText(
          "The request named a column this grouped read cannot resolve: one the read does not allow, one the table's catalogue does not describe, or a granularity for a column that is not a group key.",
        ),
      ).not.toBeNull();
      expect(
        screen.getByRole('button', { name: 'Clear grouping' }),
      ).not.toBeNull();
    });

    it('blames no column when a key combination is what was refused', () => {
      useGetTableDataErrorMock.mockReturnValue({
        column: 'delivery_date',
        estimatedRows: 73_600,
        kind: 'grouping-refused',
        message:
          'This grouping is estimated to return 73600 rows, past the 50000 ceiling. Column "delivery_date" is the widest group key at 736 distinct values — drop it or filter it down.',
        reason: 'estimate-too-large',
      });
      useGetTableGroupingKeysMock.mockReturnValue([
        'delivery_date',
        'shipping_cost',
        'is_gift',
      ]);
      useGetNormalizedColumnMock.mockReturnValue({
        key: 'delivery_date',
        label: 'Delivery Date',
      });

      renderInTable(<TableEmptyState />);

      expect(screen.getByRole('heading').textContent).toBe(
        'This grouping was refused',
      );
      expect(screen.getByText(/widest group key/)).not.toBeNull();
      expect(
        screen.getByRole('button', { name: 'Clear grouping' }),
      ).not.toBeNull();
    });
  });

  it('surfaces a cancelled read without offering to clear a grouping', () => {
    useGetTableDataErrorMock.mockReturnValue({
      kind: 'db-canceled',
      message: 'The query was cancelled.',
    });
    useGetTableGroupingKeysMock.mockReturnValue(['total_amount']);

    renderInTable(<TableEmptyState />);

    expect(screen.getByRole('heading').textContent).toBe(
      'This query took too long',
    );
    expect(screen.getByText('The query was cancelled.')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Retry' })).not.toBeNull();
  });
});
