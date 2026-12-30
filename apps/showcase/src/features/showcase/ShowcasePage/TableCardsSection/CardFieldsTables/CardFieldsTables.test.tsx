// @vitest-environment jsdom

import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import { createIntersectionObserverFake } from '@lcabrera/ui/utils/tests/createIntersectionObserverFake.util';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { Visit } from './CardFieldsTables.types';

import { CardFieldsTables } from './CardFieldsTables.component';
import { VISIT_CARD_FIELDS, VISIT_COLUMNS } from './CardFieldsTables.constants';

const observer = createIntersectionObserverFake();

const BLANK_VISIT: Visit = {
  customer: '',
  day: '',
  end: '',
  id: 1,
  notes: '',
  phone: '',
  price: 0,
  start: '',
  status: '',
  work: '',
};

const rowsOf = (list: string) => [
  ...within(screen.getByTestId(list))
    .getByTestId('table-body')
    .querySelectorAll(':scope > tr'),
];

const labelsOf = (row: Element | undefined) =>
  [...(row?.querySelectorAll('[data-testid="table-card-label"]') ?? [])].map(
    ({ textContent }) => textContent,
  );

beforeEach(async () => {
  observer.install();

  const Stub = createRoutesStub([{ Component: CardFieldsTables, path: '/' }]);

  await act(async () => {
    render(<Stub />);
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('CardFieldsTables', () => {
  it('has the columns of a visit in both wide tables', () => {
    for (const list of ['visits', 'visits-paged'])
      expect(
        within(screen.getByTestId(list))
          .getAllByRole('columnheader')
          .map(({ textContent }) =>
            textContent.replace(/(?<label>.+)\k<label> column actions$/u, '$1'),
          ),
      ).toStrictEqual([
        'Id',
        'Customer',
        'Status',
        'Work',
        'Day',
        'Start',
        'End',
        'Phone',
        'Price',
        'Notes',
        'Actions',
      ]);

    expect(
      VISIT_COLUMNS.filter(({ isPrimaryKey }) => isPrimaryKey).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['id']);
  });

  it.each(['visits', 'visits-paged'])(
    'gives the cards of %s the time as one field and a number to call',
    (list) => {
      const [first, , third] = rowsOf(list);

      expect(labelsOf(first)).toStrictEqual([
        'Work',
        'Day',
        'Time',
        'Call',
        'Price to pay',
        'Notes',
      ]);
      expect(first?.textContent).toContain('Time9:00 to 9:45');
      expect(
        within(screen.getByTestId(list))
          .getAllByRole('link', { name: 'Call Robin de Vries, 555-0101' })[0]
          ?.getAttribute('href'),
      ).toBe('tel:555-0101');
      expect(third?.querySelector('a[href^="tel:"]')).toBeNull();
      expect(
        within(screen.getByTestId(list))
          .getAllByRole('link', { name: 'Open: Robin de Vries' })[0]
          ?.getAttribute('href'),
      ).toBe('/?visit=1');
    },
  );

  it.each([
    { label: 'Planned', tone: 'info' },
    { label: 'Confirmed', tone: 'info' },
    { label: 'Done', tone: 'success' },
  ] as const)('gives $label the $tone badge', ({ label, tone }) => {
    const [shown] = screen.getAllByText(label);

    cleanup();
    render(<StatusBadge label={label} tone={tone} />);

    expect(shown?.className).toContain(screen.getByText(label).className);
  });

  it('names every column and every field once', () => {
    expect(
      VISIT_COLUMNS.filter(({ compact }) => compact === 'hidden').map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['id', 'start', 'end', 'phone']);
    expect(
      VISIT_CARD_FIELDS.map(({ columnKey, id, place }) => [
        columnKey ?? id,
        place,
      ]),
    ).toStrictEqual([
      ['customer', 'title'],
      ['status', 'title'],
      ['work', undefined],
      ['day', undefined],
      ['time', undefined],
      ['call', undefined],
      ['price', undefined],
      ['notes', 'full'],
    ]);
    expect(
      VISIT_COLUMNS.flatMap(
        ({ rowActions }) =>
          rowActions?.({ ...BLANK_VISIT, id: 7 }).map(({ id, to }) => [
            id,
            to,
          ]) ?? [],
      ),
    ).toStrictEqual([['open', '?visit=7']]);
  });

  it('shows whole headings where the values are short, and sorts by all but the id and the notes', () => {
    expect(
      VISIT_COLUMNS.filter(({ shouldFitLabel }) => shouldFitLabel).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['start', 'end', 'phone', 'price']);
    expect(
      VISIT_COLUMNS.filter(({ isSortable }) => isSortable === false).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['id', 'notes']);
  });

  it('has the sort list, a title and the settings in the first table', () => {
    const visits = within(screen.getByTestId('visits'));

    expect(visits.getByRole('combobox', { name: 'Sort by' })).toBeDefined();
    expect(visits.getByRole('heading', { name: 'Visits' })).toBeDefined();
    expect(
      visits.getByRole('button', { name: 'Table settings' }),
    ).toBeDefined();
  });

  it('loads the other visits in pages of 10', async () => {
    expect(rowsOf('visits')).toHaveLength(4);
    expect(rowsOf('visits-paged')).toHaveLength(10);

    await act(async () => {
      observer.trigger(true);
    });

    expect(rowsOf('visits-paged')).toHaveLength(20);
    expect(screen.getByRole('heading', { name: 'All visits' })).toBeDefined();
    expect(observer.watchedRoots()).toContain(
      within(screen.getByTestId('visits-paged')).getByTestId(
        'table-scroll-container',
      ),
    );
  });
});
