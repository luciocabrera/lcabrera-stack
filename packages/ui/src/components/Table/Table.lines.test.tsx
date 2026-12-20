// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type {
  TableColumn,
  TableLayoutMode,
  TableMetaState,
} from './Table.types';

import { FiltersDataProvider } from './contexts/FiltersData';
import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';
import { TABLE_GROUP_ROW_FIELD } from './Table.constants';
import { referenceStyles } from './Table.lines.fixtures.stylex';
import { tableStyles } from './TableBase/TableBase.stylex';

type LineProps = {
  readonly hasColumnLines?: boolean;
  readonly isStriped?: boolean;
};

type Reading = {
  readonly id: number;
  readonly value: number;
};

const COLUMNS: readonly TableColumn<Reading>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Id' },
  { dataType: 'number', key: 'value', label: 'Value' },
];

const ROWS: readonly Reading[] = Array.from({ length: 6 }, (_unused, id) => ({
  id,
  value: id * 10,
}));

const TOTAL_ROW = {
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates: [],
    count: 6,
    isSubtotal: true,
    path: [],
  },
};

const LAYOUTS = ['static', 'virtual'] as const;

afterEach(cleanup);

type RenderReadingsArgs = {
  readonly layout: TableLayoutMode;
  readonly lines?: LineProps;
  readonly metaState?: Partial<TableMetaState>;
  readonly rows?: readonly Record<string, unknown>[];
};

const renderReadings = ({
  layout,
  lines = {},
  metaState = {},
  rows = ROWS,
}: RenderReadingsArgs) =>
  render(
    <TableConfigProvider<Reading>
      columnsState={{
        columnPinning: { left: ['id'], right: [] },
        columns: [...COLUMNS],
      }}
      metaState={metaState}
    >
      <TableFocusProvider>
        <FiltersDataProvider<Reading> columns={[...COLUMNS]}>
          <TableOwnStackContext value>
            <Table<Reading, readonly Reading[]>
              columns={COLUMNS}
              dataSelector={(response) => response}
              layout={layout}
              response={rows as readonly Reading[]}
              {...lines}
            />
          </TableOwnStackContext>
        </FiltersDataProvider>
      </TableFocusProvider>
    </TableConfigProvider>,
  );

const elementsOf = (selector: string) => {
  const elements = [
    ...screen.getByTestId('table').querySelectorAll<HTMLElement>(selector),
  ];

  if (elements.length === 0) throw new Error(`nothing matches ${selector}`);

  return elements;
};

const bodyRows = () => elementsOf('tbody tr[role="row"]');

const stripedRows = () =>
  bodyRows().filter((element) =>
    hasStylexStyle({ element, style: referenceStyles.stripe }),
  );

const drawsColumnLines = () => {
  const element = screen.getByTestId('table');

  return {
    hidden: hasStylexStyle({ element, style: tableStyles.lines.hidden }),
    shown: hasStylexStyle({ element, style: tableStyles.lines.shown }),
  };
};

describe.each(LAYOUTS)('Table stripes in the %s layout', (layout) => {
  it('stripes every row when nothing sets it', () => {
    renderReadings({ layout });

    expect(stripedRows()).toHaveLength(bodyRows().length);
    expect(screen.getByTestId('table').dataset.striped).toBe('true');
  });

  it('stripes no row with isStriped off', () => {
    renderReadings({ layout, lines: { isStriped: false } });

    expect(stripedRows()).toHaveLength(0);
    expect(screen.getByTestId('table').dataset.striped).toBe('false');
  });

  it('lets the meta state win over the prop, either way', () => {
    renderReadings({
      layout,
      lines: { isStriped: true },
      metaState: { isStriped: false },
    });

    expect(stripedRows()).toHaveLength(0);

    cleanup();
    renderReadings({
      layout,
      lines: { isStriped: false },
      metaState: { isStriped: true },
    });

    expect(stripedRows()).toHaveLength(bodyRows().length);
  });

  it('never stripes a group row', () => {
    renderReadings({ layout, rows: [TOTAL_ROW] });

    expect(stripedRows()).toHaveLength(0);
  });
});

describe.each(LAYOUTS)('Table column lines in the %s layout', (layout) => {
  it('shows them when nothing sets it', () => {
    renderReadings({ layout });

    expect(drawsColumnLines()).toStrictEqual({ hidden: false, shown: true });
  });

  it('hides them with hasColumnLines off, and keeps the stripes', () => {
    renderReadings({ layout, lines: { hasColumnLines: false } });

    expect(drawsColumnLines()).toStrictEqual({ hidden: true, shown: false });
    expect(stripedRows()).toHaveLength(bodyRows().length);
  });

  it('lets the meta state win over the prop, either way', () => {
    renderReadings({
      layout,
      lines: { hasColumnLines: true },
      metaState: { hasColumnLines: false },
    });

    expect(drawsColumnLines()).toStrictEqual({ hidden: true, shown: false });

    cleanup();
    renderReadings({
      layout,
      lines: { hasColumnLines: false },
      metaState: { hasColumnLines: true },
    });

    expect(drawsColumnLines()).toStrictEqual({ hidden: false, shown: true });
  });

  it.each(['tbody td', 'thead th'])(
    'sizes every line beside a %s from the table, the pinned edge included',
    (selector) => {
      renderReadings({ layout });

      const [pinned, unpinned] = elementsOf(selector);

      expect(
        hasStylexStyle({
          element: pinned as HTMLElement,
          style: referenceStyles.pinnedLeftEdge,
        }),
      ).toBe(true);
      expect(
        hasStylexStyle({
          element: unpinned as HTMLElement,
          style: referenceStyles.columnLine,
        }),
      ).toBe(true);
    },
  );
});

describe('Table row lines', () => {
  it.each(['tbody td', 'thead th'])(
    'are drawn on every %s in the static layout, whatever the props',
    (selector) => {
      renderReadings({
        layout: 'static',
        lines: { hasColumnLines: false, isStriped: false },
      });

      expect(
        elementsOf(selector).every((element) =>
          hasStylexStyle({ element, style: referenceStyles.rowLine }),
        ),
      ).toBe(true);
    },
  );

  it('leave out the last body row of a static table, which its frame or footer closes', () => {
    renderReadings({ layout: 'static' });

    expect(
      bodyRows().every((element) =>
        hasStylexStyle({ element, style: referenceStyles.setsBodyRowLine }),
      ),
    ).toBe(true);
    expect(
      elementsOf('thead tr').every((element) =>
        hasStylexStyle({ element, style: referenceStyles.setsHeaderRowLine }),
      ),
    ).toBe(true);
    expect(
      elementsOf('thead tr').some((element) =>
        hasStylexStyle({ element, style: referenceStyles.setsBodyRowLine }),
      ),
    ).toBe(false);
  });

  it('stay on the row in the virtual layout, so no cell draws a second one', () => {
    renderReadings({ layout: 'virtual' });

    expect(
      elementsOf('tbody td, thead th').some((element) =>
        hasStylexStyle({ element, style: referenceStyles.rowLine }),
      ),
    ).toBe(false);
    expect(
      elementsOf('tr[role="row"]').some(
        (element) =>
          hasStylexStyle({ element, style: referenceStyles.setsBodyRowLine }) ||
          hasStylexStyle({ element, style: referenceStyles.setsHeaderRowLine }),
      ),
    ).toBe(false);
  });

  it('rule off the grand total on its cells in the static layout, and no other row', () => {
    renderReadings({ layout: 'static', rows: [...ROWS, TOTAL_ROW] });

    const ruled = bodyRows().map((element) =>
      hasStylexStyle({ element, style: referenceStyles.setsRowRule }),
    );

    expect(ruled).toStrictEqual([...ROWS.map(() => false), true]);
    expect(
      bodyRows()
        .slice(0, -1)
        .every((element) =>
          hasStylexStyle({ element, style: referenceStyles.setsNoRowRule }),
        ),
    ).toBe(true);
    expect(
      elementsOf('tbody td').every((element) =>
        hasStylexStyle({ element, style: referenceStyles.rowRule }),
      ),
    ).toBe(true);
  });
});
