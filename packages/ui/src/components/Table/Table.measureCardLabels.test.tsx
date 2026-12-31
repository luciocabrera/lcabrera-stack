// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type Row = Record<string, unknown>;

const COLUMNS: readonly TableColumn<Row>[] = [
  { dataType: 'string', key: 'status', label: 'Status' },
  { dataType: 'number', key: 'paid', label: 'Paid' },
  { dataType: 'number', key: 'due', label: 'Due' },
];

const AGGREGATES = [
  { columnKey: 'paid', fn: 'sum' },
  { columnKey: 'due', fn: 'sum' },
] as const;

const CARDS = { compactLayout: 'cards', layout: 'static' } as const;

const NO_CARDS = { compactLayout: 'none', layout: 'static' } as const;

const NAMES = ['Status', 'Sum of Paid', 'Sum of Due'];

const ROWS: readonly Row[] = [
  {
    [TABLE_GROUP_ROW_FIELD]: {
      aggregates: AGGREGATES.map((aggregate) => ({ ...aggregate, value: 7 })),
      count: 3,
      isSubtotal: false,
      path: [{ columnKey: 'status', label: 'Open', value: 'Open' }],
    },
  },
];

const renderGrouped = async (choice: typeof CARDS | typeof NO_CARDS) => {
  const dataPromise = Promise.resolve(ROWS);

  await act(async () => {
    renderGroupedTableRoute(
      <AppProviders>
        <TableLayout<Row, readonly Row[]>
          columnsState={createEmptyColumnsState({ columns: COLUMNS })}
          {...choice}
          activeFilterChips='all'
          dataPromise={dataPromise}
          features={{ columnMenu: true }}
          groupingState={{ aggregates: AGGREGATES, keys: ['status'] }}
          metaState={{
            persistenceKey: 'measure-card-labels',
            title: { plural: 'Bookings', singular: 'Booking' },
          }}
        />
      </AppProviders>,
    );
    await dataPromise;
  });
};

const textsOf = (elements: readonly HTMLElement[]) =>
  elements.map(({ textContent }) => textContent);

const headerNames = () =>
  screen
    .getAllByRole('columnheader')
    .map((header) => header.getAttribute('aria-label'));

afterEach(cleanup);

describe('the measures of a grouped table as cards', () => {
  it('names the measured column in the label of each value', async () => {
    await renderGrouped(CARDS);

    expect(textsOf(screen.getAllByTestId('table-card-label'))).toStrictEqual(
      NAMES,
    );
  });

  it('names the measured column in the list to sort by', async () => {
    await renderGrouped(CARDS);

    const options = within(screen.getByTestId('table-cards-sort')).getAllByRole(
      'option',
    );

    expect(textsOf(options)).toStrictEqual(['None', ...NAMES]);
  });

  it('gives the header the names it has without cards', async () => {
    await renderGrouped(CARDS);

    const names = headerNames();

    cleanup();
    await renderGrouped(NO_CARDS);

    expect(names).toStrictEqual(headerNames());
    expect(textsOf(screen.getAllByTestId('table-header-label'))).toStrictEqual([
      'Status',
      'Sum',
      'Sum',
    ]);
  });

  it('are in the chip of a sort by a sum', async () => {
    await renderGrouped(CARDS);
    const list = screen.getByLabelText<HTMLSelectElement>('Sort by');
    const { value } =
      [...list.options].find(({ text }) => text === 'Sum of Due') ?? {};
    await act(async () => {
      fireEvent.change(list, { target: { value } });
    });

    expect(
      screen.getByRole('button', {
        name: 'Clear sorting: Sorted by Sum of Due',
      }),
    ).not.toBeNull();
  });
});
