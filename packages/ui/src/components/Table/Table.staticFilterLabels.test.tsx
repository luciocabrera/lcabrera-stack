// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { createStaticFilterOptions } from '#ui/utils/filters';
import { renderTableCookieRoute } from '#ui/utils/tests/renderTableCookieRoute.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type { ColumnFiltersState, TableColumn } from './Table.types';

import { Table } from './Table.component';
import { TableLayout } from './TableLayout';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';

type Booking = {
  readonly reference: string;
  readonly status: string;
};

const BOOKINGS: readonly Booking[] = [
  { reference: 'B-1', status: 'confirmed' },
  { reference: 'B-2', status: 'no_show' },
  { reference: 'B-3', status: 'cancelled' },
];

const STATUS_VALUES = ['confirmed', 'no_show', 'cancelled'];

const STATUS_OPTIONS = [
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'No show', value: 'no_show' },
  { label: 'Cancelled', value: 'cancelled' },
];

const columnsWith = (
  filterOptions: Pick<TableColumn<Booking>, 'filterOptionsDescriptor'>,
): readonly TableColumn<Booking>[] => [
  { dataType: 'string', key: 'reference', label: 'Reference' },
  { dataType: 'string', key: 'status', label: 'Status', ...filterOptions },
];

const LABELLED_COLUMNS = columnsWith(createStaticFilterOptions(STATUS_OPTIONS));

const UNLABELLED_COLUMNS = columnsWith(
  createStaticFilterOptions(STATUS_VALUES),
);

const RESTORED_FILTERS: Partial<ColumnFiltersState<Booking>> = {
  status: { operator: 'equals', type: 'select', values: ['no_show'] },
};

beforeAll(stubPopoverAndDialog);

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}

      public unobserve() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

const settle = () => act(async () => {});

const statusCells = () =>
  screen
    .getAllByRole('gridcell')
    .filter((cell) => cell.dataset.columnKey === 'status')
    .map((cell) => cell.textContent);

const openStatusFilter = async () => {
  fireEvent.click(
    screen.getByRole('button', { name: 'Status column actions' }),
  );
  fireEvent.click(screen.getByText('Manage Column'));
  await settle();
  fireEvent.click(screen.getByRole('tab', { name: 'Filter' }));
  await settle();
};

const startStatusFilter = async () => {
  await openStatusFilter();
  fireEvent.click(screen.getByText('Select operator...'));
  await settle();
  fireEvent.click(screen.getByRole('option', { name: 'Equals' }));
  await settle();
};

const optionNames = () =>
  within(screen.getByRole('listbox'))
    .getAllByRole('option')
    .map((option) => option.textContent);

const pickOption = async (name: string) => {
  fireEvent.click(within(screen.getByRole('listbox')).getByText(name));
  await settle();
};

const acceptSettings = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
  await settle();
};

describe('a static filter given labels', () => {
  it('lists the labels in the select filter', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();

    await waitFor(() => {
      expect(optionNames()).toContain('No show');
    });
    expect(optionNames()).not.toContain('no_show');
    expect(optionNames()).toEqual(
      expect.arrayContaining(['Confirmed', 'No show', 'Cancelled']),
    );
  });

  it('matches a search against the labels', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();
    fireEvent.change(screen.getByPlaceholderText('Search options...'), {
      target: { value: 'show' },
    });
    await settle();

    await waitFor(() => {
      expect(optionNames()).toContain('No show');
    });
    expect(optionNames()).not.toContain('Confirmed');
  });

  it('filters the rows by the value of the label chosen', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();
    await pickOption('No show');
    await acceptSettings();

    expect(statusCells()).toStrictEqual(['no_show']);
  });

  it('prints the label of a chosen option where the filter shows it', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();
    await pickOption('No show');

    expect(
      screen.getByRole('button', { name: 'Remove No show' }),
    ).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Remove no_show' })).toBeNull();
  });

  it('removes the value when its label chip is removed', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();
    await pickOption('No show');
    await pickOption('Cancelled');
    fireEvent.click(screen.getByRole('button', { name: 'Remove No show' }));
    await settle();
    await acceptSettings();

    expect(statusCells()).toStrictEqual(['cancelled']);
  });

  it('prints the label of an applied filter when the column filter is opened again', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();
    await pickOption('No show');
    await acceptSettings();
    await openStatusFilter();

    expect(
      screen.getByRole('button', { name: 'Remove No show' }),
    ).not.toBeNull();
    expect(
      within(screen.getByRole('listbox'))
        .getByRole('option', { name: 'No show' })
        .getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('prints the label of an applied filter in the table settings filters', async () => {
    render(<Table columns={LABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();
    await pickOption('No show');
    await acceptSettings();

    fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
    await settle();
    fireEvent.click(screen.getByRole('tab', { name: 'Filters' }));
    await settle();
    fireEvent.click(
      within(screen.getByTestId('filter-item-status')).getByRole('button', {
        name: /^▶Status:\s*No show$/,
      }),
    );
    await settle();

    const item = screen.getByTestId('filter-item-status');

    expect(
      within(item).getByRole('button', { name: 'Remove No show' }),
    ).not.toBeNull();
    expect(within(item).queryByText('no_show')).toBeNull();
  });

  it('writes the value, not the label, to the URL and to every saved entry', async () => {
    const submissions = await renderTableCookieRoute(
      <TableLayout<Booking, readonly Booking[]>
        columnsState={createEmptyColumnsState({ columns: LABELLED_COLUMNS })}
        dataPromise={Promise.resolve(BOOKINGS)}
        metaState={{ persistenceKey: 'bookings' }}
      />,
    );

    await screen.findByText('B-1');
    await startStatusFilter();
    await pickOption('No show');
    await acceptSettings();

    await waitFor(() => {
      expect(submissions.join('')).toContain('"searchParamKey":"filters"');
    });

    const filtersEntry = submissions
      .flatMap(
        (submission) =>
          JSON.parse(submission) as readonly {
            readonly searchParamKey?: string;
            readonly searchParamValue?: string;
          }[],
      )
      .find((entry) => entry.searchParamKey === 'filters');

    expect(
      JSON.parse(filtersEntry?.searchParamValue ?? '{}') as unknown,
    ).toStrictEqual({ status: ['no_show'] });
    expect(submissions.join('')).not.toContain('No show');
  });

  it('prints the label of a filter restored from the saved state', async () => {
    await renderTableCookieRoute(
      <TableLayout<Booking, readonly Booking[]>
        columnsState={{
          ...createEmptyColumnsState({ columns: LABELLED_COLUMNS }),
          columnFilters: RESTORED_FILTERS as ColumnFiltersState<Booking>,
        }}
        dataPromise={Promise.resolve(BOOKINGS)}
        metaState={{ persistenceKey: 'bookings' }}
      />,
    );

    await screen.findByText('B-1');
    await openStatusFilter();

    expect(
      screen.getByRole('button', { name: 'Remove No show' }),
    ).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Remove no_show' })).toBeNull();
  });
});

describe('a static filter given no labels', () => {
  it('lists and prints the values themselves', async () => {
    render(<Table columns={UNLABELLED_COLUMNS} response={BOOKINGS} />);

    await startStatusFilter();

    await waitFor(() => {
      expect(optionNames()).toContain('no_show');
    });

    await pickOption('no_show');

    expect(
      screen.getByRole('button', { name: 'Remove no_show' }),
    ).not.toBeNull();

    await acceptSettings();

    expect(statusCells()).toStrictEqual(['no_show']);
  });
});
