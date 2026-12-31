// @vitest-environment jsdom

import type { ComponentProps, ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { use } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { TableBase } from './TableBase.component';
import { tableStyles } from './TableBase.stylex';
import { tableDensityVars } from './tableDensity.stylex';

const {
  useGetTableDensityMock,
  useGetTableHasColumnLinesMock,
  useGetTableHasMoreMock,
  useGetTableHeaderDensityMock,
  useGetTableIsBorderedMock,
  useGetTableIsLoadingMock,
  useGetTableIsStripedMock,
  useGetTableTotalRowsMock,
  useHasHeldColumnsMock,
  useHasTableRowLinesMock,
  useSyncTableGroupExpansionMock,
  useTableGridFocusMock,
  useTableGroupTreeMock,
} = vi.hoisted(() => ({
  useGetTableDensityMock: vi.fn(),
  useGetTableHasColumnLinesMock: vi.fn(),
  useGetTableHasMoreMock: vi.fn(),
  useGetTableHeaderDensityMock: vi.fn(),
  useGetTableIsBorderedMock: vi.fn(),
  useGetTableIsLoadingMock: vi.fn(),
  useGetTableIsStripedMock: vi.fn(),
  useGetTableTotalRowsMock: vi.fn(),
  useHasHeldColumnsMock: vi.fn(),
  useHasTableRowLinesMock: vi.fn(),
  useSyncTableGroupExpansionMock: vi.fn(),
  useTableGridFocusMock: vi.fn(),
  useTableGroupTreeMock: vi.fn(),
}));

vi.mock('../contexts/TableConfig/columns/selectors', () => ({
  useHasHeldColumns: useHasHeldColumnsMock,
}));

vi.mock('../contexts/TableConfig/meta/selectors', () => ({
  useGetTableDensity: useGetTableDensityMock,
  useGetTableHasColumnLines: useGetTableHasColumnLinesMock,
  useGetTableHeaderDensity: useGetTableHeaderDensityMock,
  useGetTableIsBordered: useGetTableIsBorderedMock,
  useGetTableIsStriped: useGetTableIsStripedMock,
  useGetTableTitlePlural: () => undefined,
}));

vi.mock('../contexts/TableData/data/selectors', () => ({
  useGetTableHasMore: useGetTableHasMoreMock,
  useGetTableIsLoading: useGetTableIsLoadingMock,
  useGetTableTotalRows: useGetTableTotalRowsMock,
}));

// The focus wiring is exercised end to end in Table.gridFocus.test.tsx, against
// a real provider stack and a real virtualization window. Stubbing it here keeps
// this suite about the element TableBase renders.
vi.mock('#ui/components/Table/hooks', () => ({
  useHasTableCards: () => false,
  useHasTableRowLines: useHasTableRowLinesMock,
  useSyncTableGroupExpansion: useSyncTableGroupExpansionMock,
  useTableGridFocus: useTableGridFocusMock,
  useTableGroupTree: useTableGroupTreeMock,
}));

afterEach(() => {
  cleanup();
});

type DensityVariable =
  | 'bodyFontSize'
  | 'bodyPaddingInline'
  | 'headerBandFontSize'
  | 'headerFontSize'
  | 'headerPaddingInline';

const toInlineVariableName = (reference: string) =>
  `--x---${reference.slice('var(--'.length, -1)}`;

type ReadDensityVariableArgs = {
  readonly name: DensityVariable;
  readonly style: CSSStyleDeclaration;
};

type RenderTableBaseArgs = {
  readonly cellText?: string;
  readonly props?: ComponentProps<typeof TableBase>;
};

const readDensityVariable = ({ name, style }: ReadDensityVariableArgs) =>
  style.getPropertyValue(toInlineVariableName(tableDensityVars[name]));

const renderTableBase = ({
  cellText = 'Orders',
  props = {},
}: RenderTableBaseArgs = {}) =>
  render(
    <TableBase {...props}>
      <tbody>
        <tr>
          <td>{cellText}</td>
        </tr>
      </tbody>
    </TableBase>,
  );

const PresentationIn = ({
  children,
  layout,
}: {
  readonly children: ReactNode;
  readonly layout: 'static' | 'virtual';
}) => {
  const presentation = use(TablePresentationContext);

  return (
    <TablePresentationContext value={{ ...presentation, layout }}>
      {children}
    </TablePresentationContext>
  );
};

describe('TableBase', () => {
  beforeEach(() => {
    useGetTableDensityMock.mockReturnValue('comfortable');
    useGetTableHeaderDensityMock.mockReturnValue('comfortable');
    useGetTableHasColumnLinesMock.mockReturnValue(true);
    useGetTableIsBorderedMock.mockReturnValue(true);
    useGetTableIsStripedMock.mockReturnValue(false);
    useGetTableIsLoadingMock.mockReturnValue(false);
    useGetTableTotalRowsMock.mockReturnValue(0);
    useGetTableHasMoreMock.mockReturnValue(false);
    useHasHeldColumnsMock.mockReturnValue(false);
    useHasTableRowLinesMock.mockReturnValue(false);
    useTableGridFocusMock.mockReturnValue({ tabIndex: 0 });
    useTableGroupTreeMock.mockReturnValue({
      isTreeGrid: false,
      rowMeta: undefined,
      rows: [],
    });
  });

  it('renders children inside a table element', () => {
    renderTableBase();

    const table = screen.getByTestId('table');
    expect(table.tagName).toBe('TABLE');
    expect(screen.getByText('Orders').textContent).toBe('Orders');
  });

  it.each([
    { hasFiller: true, isHeld: true, layout: 'static' },
    { hasFiller: false, isHeld: false, layout: 'static' },
    { hasFiller: false, isHeld: true, layout: 'virtual' },
  ] as const)(
    'has a filler cell: $hasFiller in the $layout layout with every column held: $isHeld',
    ({ hasFiller, isHeld, layout }) => {
      useHasHeldColumnsMock.mockReturnValue(isHeld);

      render(
        <PresentationIn layout={layout}>
          <TableBase />
        </PresentationIn>,
      );

      expect(
        hasStylexStyle({
          element: screen.getByTestId('table'),
          style: tableStyles.heldColumns,
        }),
      ).toBe(hasFiller);
    },
  );

  it('reflects striped state via data attribute', () => {
    useGetTableIsStripedMock.mockReturnValue(true);

    renderTableBase({ cellText: 'Striped' });

    const table = screen.getByTestId('table');
    expect(table.dataset.striped).toBe('true');
  });

  it('declares role=grid, because the display overrides removed the implicit one', () => {
    renderTableBase();

    expect(screen.getByRole('grid')).toBe(screen.getByTestId('table'));
  });

  it('reports aria-rowcount as the dataset plus its header row', () => {
    useGetTableTotalRowsMock.mockReturnValue(120);

    renderTableBase();

    expect(screen.getByRole('grid').getAttribute('aria-rowcount')).toBe('121');
  });

  it('reports a resolved empty grid as holding exactly its header row', () => {
    useGetTableTotalRowsMock.mockReturnValue(0);
    useGetTableIsLoadingMock.mockReturnValue(false);

    renderTableBase();

    expect(screen.getByRole('grid').getAttribute('aria-rowcount')).toBe('1');
  });

  it('reports an unknown aria-rowcount only while the data has not resolved', () => {
    useGetTableTotalRowsMock.mockReturnValue(0);
    useGetTableIsLoadingMock.mockReturnValue(true);

    renderTableBase();

    expect(screen.getByRole('grid').getAttribute('aria-rowcount')).toBe('-1');
  });

  it('keeps its ARIA contract when a caller passes conflicting props', () => {
    useGetTableTotalRowsMock.mockReturnValue(120);

    renderTableBase({ props: { 'aria-rowcount': 7, role: 'table' } });

    const grid = screen.getByTestId('table');
    expect(grid.getAttribute('role')).toBe('grid');
    expect(grid.getAttribute('aria-rowcount')).toBe('121');
  });

  it('upgrades to role=treegrid, and counts the rows a collapse leaves standing', () => {
    useGetTableTotalRowsMock.mockReturnValue(120);
    useTableGroupTreeMock.mockReturnValue({
      isTreeGrid: true,
      rowMeta: [],
      rows: [{}, {}, {}],
    });

    renderTableBase();

    const grid = screen.getByTestId('table');
    expect(grid.getAttribute('role')).toBe('treegrid');
    expect(grid.getAttribute('aria-rowcount')).toBe('4');
  });

  it.each([
    { gridCalls: 0, layout: 'static' },
    { gridCalls: 1, layout: 'virtual' },
  ] as const)(
    'gives a focus in a $layout table to the caller, and $gridCalls times to the grid',
    ({ gridCalls, layout }) => {
      const onGridFocus = vi.fn();
      const onFocus = vi.fn();

      useTableGridFocusMock.mockReturnValue({
        onFocus: onGridFocus,
        tabIndex: 0,
      });
      render(
        <PresentationIn layout={layout}>
          <TableBase onFocus={onFocus}>
            <tbody />
          </TableBase>
        </PresentationIn>,
      );
      fireEvent.focus(screen.getByTestId('table'));

      expect(onFocus).toHaveBeenCalledOnce();
      expect(onGridFocus).toHaveBeenCalledTimes(gridCalls);
    },
  );

  it.each([
    { hasMore: true, hasRowLines: false, rowCount: '121' },
    { hasMore: false, hasRowLines: false, rowCount: null },
    { hasMore: true, hasRowLines: true, rowCount: null },
  ])(
    'counts the rows of a static table as $rowCount, with hasMore $hasMore and hasRowLines $hasRowLines',
    ({ hasMore, hasRowLines, rowCount }) => {
      useGetTableTotalRowsMock.mockReturnValue(120);
      useGetTableHasMoreMock.mockReturnValue(hasMore);
      useHasTableRowLinesMock.mockReturnValue(hasRowLines);
      render(
        <PresentationIn layout='static'>
          <TableBase>
            <tbody />
          </TableBase>
        </PresentationIn>,
      );

      expect(screen.getByTestId('table').getAttribute('aria-rowcount')).toBe(
        rowCount,
      );
    },
  );

  it('forwards native table attributes', () => {
    renderTableBase({ cellText: 'Summary', props: { title: 'orders-table' } });

    const table = screen.getByTitle('orders-table');
    expect(table.tagName).toBe('TABLE');
  });

  it('sets the body variables from the density and the header variables from the header density', () => {
    useGetTableDensityMock.mockReturnValue('dense');
    useGetTableHeaderDensityMock.mockReturnValue('spacious');

    renderTableBase();

    const { style } = screen.getByTestId('table');
    expect(readDensityVariable({ name: 'bodyFontSize', style }).trim()).toBe(
      typography.fontSizeXs,
    );
    expect(
      readDensityVariable({ name: 'bodyPaddingInline', style }).trim(),
    ).toBe(spacing.xxs);
    expect(readDensityVariable({ name: 'headerFontSize', style }).trim()).toBe(
      typography.fontSizeSm,
    );
    expect(
      readDensityVariable({ name: 'headerPaddingInline', style }).trim(),
    ).toBe(spacing.md);
    expect(
      readDensityVariable({ name: 'headerBandFontSize', style }).trim(),
    ).toBe(typography.fontSizeXs);
  });
});
