// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

const {
  MockResizeHandle,
  MockTableHeaderActionsMenu,
  useGetColumnWidthMock,
  useGetNormalizedColumnMock,
  useGetPinnedColumnInfoMock,
} = vi.hoisted(() => ({
  MockResizeHandle: vi.fn(() => <button type='button'>Resize</button>),
  MockTableHeaderActionsMenu: vi.fn(() => <div>Menu</div>),
  useGetColumnWidthMock: vi.fn(),
  useGetNormalizedColumnMock: vi.fn(),
  useGetPinnedColumnInfoMock: vi.fn(),
}));

vi.mock('../contexts/TableConfig/columns/selectors', () => ({
  useGetColumnSortPlace: vi.fn(),
  useGetColumnWidth: useGetColumnWidthMock,
  useGetNormalizedColumn: useGetNormalizedColumnMock,
  useGetPinnedColumnInfo: useGetPinnedColumnInfoMock,
}));

vi.mock(
  '../contexts/TableConfig/columns/selectors/useGetHeldTableWidth.hook',
  () => ({ useGetHeldTableWidth: () => undefined }),
);

vi.mock('../contexts/TableConfig/meta/selectors', () => ({
  useGetTableLocale: () => 'en-US',
}));

vi.mock('#ui/components/Table/contexts/TableConfig/columns/actions', () => ({
  useSetColumnSorting: () => vi.fn(),
}));

vi.mock('./ResizeHandle', () => ({
  ResizeHandle: MockResizeHandle,
}));

vi.mock('./TableHeaderActionsMenu', () => ({
  TableHeaderActionsMenu: MockTableHeaderActionsMenu,
}));

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { TableHeaderCell } from './TableHeaderCell.component';
import { tableHeaderCellStyles } from './TableHeaderCell.stylex';

const createColumn = (overrides: Record<string, unknown> = {}) => ({
  isHeaderHidden: false,
  isResizable: true,
  isSortable: true,
  isStatic: false,
  key: 'name',
  label: 'Name',
  maxWidth: undefined,
  minWidth: undefined,
  sortDirection: undefined,
  ...overrides,
});

const renderCell = (
  props: Partial<Parameters<typeof TableHeaderCell>[0]> = {},
) =>
  render(
    <table>
      <thead>
        <tr>
          <TableHeaderCell columnKey='name' {...props} />
        </tr>
      </thead>
    </table>,
  );

afterEach(() => {
  cleanup();
});

describe('TableHeaderCell', () => {
  it('renders the column label', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(createColumn());

    renderCell();

    expect(screen.getByText('Name')).not.toBeNull();
  });

  it('renders a column with a small maximum at that maximum, the width its pinned offset assumes', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(createColumn({ maxWidth: 40 }));

    renderCell();

    const header = screen.getByRole('columnheader');
    const expected = Object.entries(
      stylex.props(tableHeaderCellStyles.base(40, 40)).style ?? {},
    );

    expect(expected.length).toBeGreaterThan(0);
    expect(
      expected.map(([property]) => header.style.getPropertyValue(property)),
    ).toStrictEqual(expected.map(([, value]) => String(value)));
  });

  it('renders ResizeHandle when the column is resizable', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(createColumn());

    renderCell();

    expect(MockResizeHandle).toHaveBeenCalledWith(
      expect.objectContaining({
        columnKey: 'name',
        columnLabel: 'Name',
      }),
      undefined,
    );
  });

  it('omits ResizeHandle when the column is not resizable', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ isResizable: false }),
    );

    renderCell();

    expect(MockResizeHandle).not.toHaveBeenCalled();
  });

  it('draws ResizeHandle for a static column only when isResizable is true', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ isResizable: true, isStatic: true }),
    );

    renderCell();

    expect(MockResizeHandle).toHaveBeenCalledTimes(1);

    MockResizeHandle.mockClear();
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ isResizable: undefined, isStatic: true }),
    );
    renderCell();

    expect(MockResizeHandle).not.toHaveBeenCalled();
  });

  it('forwards sort/pin/settings state to TableHeaderActionsMenu', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue({
      isFirstPinnedRight: false,
      isLastPinnedLeft: true,
      offset: 0,
      side: 'left',
    });
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ isStatic: true, sortDirection: 'asc' }),
    );

    renderCell({
      hasSettings: true,
    });

    expect(MockTableHeaderActionsMenu).toHaveBeenCalledWith(
      expect.objectContaining({
        columnKey: 'name',
        columnLabel: 'Name',
        hasSettings: true,
        isSortable: true,
        isStatic: true,
        pinSide: 'left',
        sortDirection: 'asc',
      }),
      undefined,
    );
  });

  it('shows the loading skeleton overlay when isLoadingState is true', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(createColumn());

    const { container } = renderCell({ isLoadingState: true });

    expect(container.querySelector(':scope th > div')).not.toBeNull();
  });

  it.each([
    { columnMenu: true, isFilled: true, layout: 'static' },
    { columnMenu: false, isFilled: false, layout: 'static' },
    { columnMenu: true, isFilled: false, layout: 'virtual' },
  ] as const)(
    'gives the label the height of its cell: $isFilled with a $layout layout and columnMenu $columnMenu',
    ({ columnMenu, isFilled, layout }) => {
      useGetColumnWidthMock.mockReturnValue(undefined);
      useGetPinnedColumnInfoMock.mockReturnValue(undefined);
      useGetNormalizedColumnMock.mockReturnValue(createColumn());
      render(
        <TablePresentationContext
          value={resolveTablePresentation({ features: { columnMenu }, layout })}
        >
          <table>
            <thead>
              <tr>
                <TableHeaderCell columnKey='name' />
              </tr>
            </thead>
          </table>
        </TablePresentationContext>,
      );

      const header = screen.getByRole('columnheader');
      const row = header.querySelector(':scope > div');

      expect(
        hasStylexStyle({
          element: header,
          style: tableHeaderCellStyles.staticFill,
        }),
      ).toBe(isFilled);
      expect(
        row !== null &&
          hasStylexStyle({
            element: row,
            style: tableHeaderCellStyles.staticFillRow,
          }),
      ).toBe(isFilled);
      expect(
        row !== null &&
          hasStylexStyle({
            element: row,
            style: tableHeaderCellStyles.fillRow,
          }),
      ).toBe(columnMenu);
    },
  );

  it('keeps a hidden header named for assistive technology while rendering no visible label or controls', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ isHeaderHidden: true }),
    );

    renderCell();

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeDefined();
    expect(screen.queryByTestId('table-header-label')).toBeNull();
    expect(MockResizeHandle).not.toHaveBeenCalled();
    expect(MockTableHeaderActionsMenu).not.toHaveBeenCalled();
  });
  it('declares role=columnheader, because the display overrides removed the implicit one', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(createColumn());

    const { container } = renderCell();
    const headerCell = container.querySelector('th');

    expect(headerCell?.tagName).toBe('TH');
    expect(headerCell?.getAttribute('role')).toBe('columnheader');
    expect(headerCell?.getAttribute('scope')).toBe('col');
  });

  it('announces the applied sort direction through aria-sort', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ sortDirection: 'desc' }),
    );

    renderCell();

    expect(screen.getByRole('columnheader').getAttribute('aria-sort')).toBe(
      'descending',
    );
  });

  it('announces a sortable but unsorted column as aria-sort=none', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(createColumn());

    renderCell();

    expect(screen.getByRole('columnheader').getAttribute('aria-sort')).toBe(
      'none',
    );
  });

  it('omits aria-sort entirely on a column that cannot be sorted', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ isSortable: false }),
    );

    renderCell();

    expect(
      screen.getByRole('columnheader').getAttribute('aria-sort'),
    ).toBeNull();
  });
  it('keeps its ARIA contract when a caller passes conflicting props', () => {
    useGetColumnWidthMock.mockReturnValue(undefined);
    useGetPinnedColumnInfoMock.mockReturnValue(undefined);
    useGetNormalizedColumnMock.mockReturnValue(
      createColumn({ sortDirection: 'asc' }),
    );

    const { container } = renderCell({
      'aria-sort': 'descending',
      role: 'cell',
      scope: 'row',
    });
    const headerCell = container.querySelector('th');

    expect(headerCell?.getAttribute('role')).toBe('columnheader');
    expect(headerCell?.getAttribute('scope')).toBe('col');
    expect(headerCell?.getAttribute('aria-sort')).toBe('ascending');
  });
});
