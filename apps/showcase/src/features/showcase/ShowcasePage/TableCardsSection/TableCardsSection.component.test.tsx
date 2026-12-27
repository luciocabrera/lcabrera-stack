// @vitest-environment jsdom

import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { TableCardsSection } from './TableCardsSection.component';
import { DELIVERY_COLUMNS } from './TableCardsSection.constants';

const TITLES = ['Deliveries', 'Deliveries in a narrow box'];

const LONG_NAME =
  'Parcel 101, with a name that does not fit on one line of a card';

const SORT_LABELS = [
  'Id',
  'Parcel',
  'Status',
  'Customer',
  'Placed on',
  'Express',
  'Route',
  'Total',
];

const readCell = (cell: Element) => {
  const [input] = cell.querySelectorAll(':scope input');

  return `${input?.getAttribute('aria-label') ?? ''}${cell.textContent}`;
};

const readRow = (row: Element) =>
  [...row.querySelectorAll(':scope > td')].map((cell) => readCell(cell));

const readBadge = (label: string) => screen.getAllByText(label)[0]?.className;

beforeEach(() => {
  const Stub = createRoutesStub([{ Component: TableCardsSection, path: '/' }]);

  render(<Stub />);
});

afterEach(cleanup);

describe('TableCardsSection', () => {
  it('shows the same deliveries in a roomy and in a narrow box', () => {
    expect(
      screen.getByRole('heading', { name: 'Table as cards' }),
    ).toBeTruthy();

    for (const name of TITLES) {
      const table = screen.getByRole('table', { name });

      expect(
        [...table.querySelectorAll(':scope > tbody > tr')].map((row) =>
          readRow(row),
        ),
      ).toStrictEqual([
        [
          'D-104',
          'Parcel 104',
          'On its way',
          'CustomerRobin de Vries',
          'Placed onJan 4, 2027',
          'Express: YesExpress',
          'RouteNorth',
          'Total$ 48.50',
          'NotesRing twice. Leave it with the neighbours when nobody answers.',
          'Open',
        ],
        [
          'D-101',
          LONG_NAME,
          'Delivered',
          'CustomerSam Okafor',
          'Placed onJan 1, 2027',
          'Express: NoExpress',
          'RouteSouth',
          'Total$ 12.00',
          `Notes${'long'.repeat(20)}`,
          'Open',
        ],
        [
          'D-107',
          'Parcel 107',
          'Waiting',
          'CustomerAlex Moreau',
          'Placed onJan 7, 2027',
          'Express: NoExpress',
          'RouteEast',
          'Total$ 230.25',
          '',
          'Open',
        ],
      ]);
      expect(table.querySelector(':scope > tfoot')?.textContent).toBe(
        'Totals include tax',
      );
      expect(
        within(table).getByRole('columnheader', { name: 'Actions' }),
      ).toBeTruthy();
    }
  });

  it('links each parcel and names its button after it', () => {
    const [table] = screen.getAllByRole('table');

    if (table === undefined) throw new Error('No table is rendered.');

    const links = within(table).getAllByRole('link');

    expect(links.map((link) => link.getAttribute('href'))).toStrictEqual([
      '/swatches',
      '/swatches',
      '/swatches',
    ]);
    expect(
      ['Parcel 104', LONG_NAME, 'Parcel 107'].map(
        (parcel) =>
          within(table).getAllByRole('button', { name: `Open ${parcel}` })
            .length,
      ),
    ).toStrictEqual([1, 1, 1]);
  });

  it('draws a delivered parcel in the success tone and the others as news', () => {
    render(
      <>
        <StatusBadge label='success' tone='success' />
        <StatusBadge label='info' tone='info' />
      </>,
    );

    expect(
      ['Delivered', 'On its way', 'Waiting'].map((label) => readBadge(label)),
    ).toStrictEqual(
      ['success', 'info', 'info'].map((label) => readBadge(label)),
    );
  });

  it('draws each route as a badge', () => {
    expect(
      screen
        .getAllByTestId('table-cell-badge')
        .map((badge) => badge.textContent),
    ).toStrictEqual(['North', 'South', 'East', 'North', 'South', 'East']);
  });

  it('changes the density of both tables with the picked one, and ignores one it does not offer', () => {
    const select = screen.getByRole<HTMLSelectElement>('combobox', {
      name: 'Card density',
    });
    const readStyles = () =>
      TITLES.map((name) =>
        screen.getByRole('table', { name }).getAttribute('style'),
      );

    expect(
      [...select.options].map(({ label, value }) => [label, value]),
    ).toStrictEqual(
      ['dense', 'compact', 'comfortable', 'spacious'].map((density) => [
        density,
        density,
      ]),
    );
    expect(select.value).toBe('compact');

    const before = readStyles();

    fireEvent.change(select, { target: { value: 'spacious' } });
    expect(select.value).toBe('spacious');

    const picked = readStyles();

    expect(picked[0]).not.toBe(before[0]);
    expect(picked[1]).not.toBe(before[1]);

    fireEvent.change(select, { target: { value: 'huge' } });
    expect(readStyles()).toStrictEqual(picked);
  });

  it('offers every column but the notes and the actions to sort by', () => {
    const [select] = screen.getAllByRole<HTMLSelectElement>('combobox', {
      name: 'Sort by',
    });

    expect(
      [...(select?.options ?? [])].map(({ label }) => label),
    ).toStrictEqual(['None', ...SORT_LABELS]);
    expect(
      DELIVERY_COLUMNS.filter(({ isPrimaryKey }) => isPrimaryKey).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['id']);
  });
});
