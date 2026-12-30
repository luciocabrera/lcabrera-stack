// @vitest-environment jsdom

import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  TableChromeState,
  TableColumn,
  TableLayoutChoice,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type RenderArgs = {
  readonly layoutChoice?: TableLayoutChoice<Row>;
  readonly metaState?: Partial<TableChromeState>;
};

type Row = Record<string, unknown>;

const KEYS = ['state', 'place'] as const;

const PAID_SUM = { columnKey: 'paid', fn: 'sum' } as const;

const COLUMNS: readonly TableColumn<Row>[] = [
  { dataType: 'string', key: 'state', label: 'State' },
  { dataType: 'string', key: 'place', label: 'Place' },
  { dataType: 'number', key: 'paid', label: 'Paid' },
];

const toRow = ([value, ...path]: readonly [number, ...string[]]): Row => ({
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates: [{ ...PAID_SUM, value }],
    count: 5,
    isSubtotal: path.length < KEYS.length,
    path: path.map((label, index) => ({
      columnKey: KEYS[index],
      label,
      value: label,
    })),
  },
});

const ROWS = [
  toRow([10, 'Open', 'North']),
  toRow([30, 'Open', 'South']),
  toRow([40, 'Open']),
  toRow([60, 'Shut', 'East']),
  toRow([60, 'Shut']),
  toRow([100]),
];

const renderReport = async ({
  layoutChoice = { layout: 'virtual' },
  metaState,
}: RenderArgs) => {
  const rows: Promise<readonly Row[]> = Promise.resolve(ROWS);

  await act(async () => {
    renderGroupedTableRoute(
      <AppProviders>
        <TableLayout<Row, readonly Row[]>
          columnsState={createEmptyColumnsState({ columns: COLUMNS })}
          dataPromise={rows}
          groupingState={{
            aggregates: [PAID_SUM],
            keys: KEYS,
            mode: 'rollup',
            shares: [PAID_SUM],
          }}
          metaState={{ persistenceKey: 'single-row-subtotals', ...metaState }}
          {...layoutChoice}
        />
      </AppProviders>,
    );
    await rows;
  });
};

const readRows = () =>
  screen
    .getAllByTestId('table-group-header-row')
    .map(({ textContent }) => textContent);

afterEach(cleanup);

describe.each([
  { layout: 'virtual' },
  { layout: 'static' },
  { compactLayout: 'cards', layout: 'static' },
] as const)('single-row subtotals in %j', (layoutChoice) => {
  it('are shown unless the setting is off', async () => {
    await renderReport({ layoutChoice });

    expect(readRows()).toHaveLength(6);
  });

  it('are left out when it is, and every other row reads the same', async () => {
    await renderReport({ layoutChoice });
    const all = readRows();
    cleanup();

    await renderReport({
      layoutChoice,
      metaState: { hasSingleRowSubtotals: false },
    });

    expect(readRows()).toStrictEqual(all.toSpliced(4, 1));
    expect(all[3]).toContain('60.0%');
  });
});

describe('folding without single-row subtotals', () => {
  it('has a control only on a group whose subtotal shows', async () => {
    await renderReport({ metaState: { hasSingleRowSubtotals: false } });

    const [first, ...others] = screen.getAllByTestId('table-group-disclosure');

    expect(others).toHaveLength(0);

    fireEvent.click(first as HTMLElement);

    expect(readRows()).toHaveLength(3);
  });

  it('keeps the one row of a group in a table that starts folded', async () => {
    await renderReport({
      metaState: {
        defaultGroupFold: 'collapsed',
        hasSingleRowSubtotals: false,
      },
    });

    const rows = readRows();

    expect(rows).toHaveLength(3);
    expect(rows[1]).toContain('East');
  });
});
