// @vitest-environment jsdom

import { act, cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  TableColumn,
  TableColumnAggregate,
  TableMeasureHeadings,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type RenderArgs = {
  readonly aggregates?: readonly TableColumnAggregate[];
  readonly measureHeadings?: TableMeasureHeadings;
};

type Row = Record<string, unknown>;

const COLUMNS: readonly TableColumn<Row>[] = [
  { dataType: 'string', key: 'place', label: 'Place' },
  { dataType: 'number', key: 'visit', label: 'Visits' },
  { dataType: 'number', key: 'paid', label: 'Paid' },
];

const ONE_EACH: readonly TableColumnAggregate[] = [
  { columnKey: 'visit', fn: 'count' },
  { columnKey: 'paid', fn: 'sum' },
];

const TWO_OF_ONE: readonly TableColumnAggregate[] = [
  ...ONE_EACH,
  { columnKey: 'paid', fn: 'avg' },
];

const renderReport = async ({
  aggregates = ONE_EACH,
  measureHeadings,
}: RenderArgs) => {
  const rows: Promise<readonly Row[]> = Promise.resolve([
    {
      [TABLE_GROUP_ROW_FIELD]: {
        aggregates: aggregates.map((entry) => ({ ...entry, value: 4 })),
        count: 4,
        isSubtotal: false,
        path: [{ columnKey: 'place', label: 'North', value: 'North' }],
      },
    },
  ]);

  await act(async () => {
    renderGroupedTableRoute(
      <AppProviders>
        <TableLayout<Row, readonly Row[]>
          columnsState={createEmptyColumnsState({ columns: COLUMNS })}
          compactLayout='cards'
          dataPromise={rows}
          features={{ columnMenu: true }}
          groupingState={{ aggregates, keys: ['place'] }}
          layout='static'
          metaState={{ measureHeadings, persistenceKey: 'measure-headings' }}
        />
      </AppProviders>,
    );
    await rows;
  });
};

const textsOf = (testId: string) =>
  screen.queryAllByTestId(testId).map(({ textContent }) => textContent);

afterEach(cleanup);

describe('the headings of measures', () => {
  it('are the labels of their columns, in one row', async () => {
    await renderReport({ measureHeadings: 'column' });

    expect(textsOf('table-header-label')).toStrictEqual([
      'Place',
      'Visits',
      'Paid',
    ]);
    expect(textsOf('table-header-band')).toStrictEqual([]);
  });

  it('keep the function in the names a screen reader gives', async () => {
    await renderReport({ measureHeadings: 'column' });

    const heading = screen.getByRole('columnheader', { name: 'Sum of Paid' });

    expect(
      within(heading).getByRole('button', {
        name: 'Sum of Paid column actions',
      }),
    ).toBeDefined();
    expect(
      screen.getByRole('columnheader', { name: 'Count of Visits' }),
    ).toBeDefined();
  });

  it('are the labels on the cards and in the list to sort by', async () => {
    await renderReport({ measureHeadings: 'column' });

    expect(textsOf('table-card-label')).toStrictEqual([
      'Place',
      'Visits',
      'Paid',
    ]);
    expect(
      within(screen.getByTestId('table-cards-sort'))
        .getAllByRole('option')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['None', 'Place', 'Visits', 'Paid']);
  });

  it('keep both rows when a column has two measures', async () => {
    await renderReport({ aggregates: TWO_OF_ONE, measureHeadings: 'column' });

    expect(textsOf('table-header-label')).toStrictEqual([
      'Place',
      'Count',
      'Sum',
      'Average',
    ]);
    expect(textsOf('table-header-band')).toStrictEqual(['', 'Visits', 'Paid']);
    expect(textsOf('table-card-label')).toStrictEqual([
      'Place',
      'Count of Visits',
      'Sum of Paid',
      'Average of Paid',
    ]);
  });

  it('are the functions under the labels unless the setting asks otherwise', async () => {
    await renderReport({});

    expect(textsOf('table-header-label')).toStrictEqual([
      'Place',
      'Count',
      'Sum',
    ]);
    expect(textsOf('table-header-band')).toStrictEqual(['', 'Visits', 'Paid']);
  });
});
