// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type {
  ColumnFiltersState,
  TableColumn,
  TableColumnFormat,
} from './Table.types';

import { FiltersDataProvider } from './contexts/FiltersData';
import { TableConfigProvider } from './contexts/TableConfig';
import { TableOwnStackContext } from './contexts/TableConfig/TableOwnStackContext.context';
import { TableFocusProvider } from './contexts/TableFocus';
import { Table } from './Table.component';

type Visit = { readonly startedAt: string };

const JUST_AFTER_MIDNIGHT: readonly Visit[] = [
  { startedAt: '2026-01-01T00:30:00Z' },
];

const AROUND_NEW_YEAR: readonly Visit[] = [
  { startedAt: '2025-12-31T14:30:00Z' },
  { startedAt: '2025-12-31T15:30:00Z' },
  { startedAt: '2026-01-01T04:30:00Z' },
  { startedAt: '2026-01-01T05:30:00Z' },
];

const toColumns = (
  date?: TableColumnFormat['date'],
): readonly TableColumn<Visit>[] => [
  {
    dataType: 'date',
    format: date && { date },
    key: 'startedAt',
    label: 'Started at',
  },
];

type RenderFilteredArgs = {
  readonly columns: readonly TableColumn<Visit>[];
  readonly response: readonly Visit[];
};

const renderFilteredOnNewYear = ({ columns, response }: RenderFilteredArgs) =>
  render(
    <TableConfigProvider<Visit>
      columnsState={{
        columnFilters: {
          startedAt: {
            operator: 'equals',
            type: 'date',
            value: '2026-01-01',
          },
        } as ColumnFiltersState<Visit>,
        columns: [...columns],
      }}
    >
      <TableFocusProvider>
        <FiltersDataProvider<Visit> columns={[...columns]}>
          <TableOwnStackContext value>
            <Table columns={columns} response={response} />
          </TableOwnStackContext>
        </FiltersDataProvider>
      </TableFocusProvider>
    </TableConfigProvider>,
  );

const cellText = () => screen.getByTestId('table-body-cell').textContent;

const getRuntimeZone = () =>
  new Intl.DateTimeFormat().resolvedOptions().timeZone;

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Table date cells', () => {
  it.each([
    { expected: 'Jan 1, 2026', timeZone: 'Asia/Tokyo' },
    { expected: 'Dec 31, 2025', timeZone: 'America/New_York' },
  ])(
    "writes the day of the column's zone, $timeZone",
    ({ expected, timeZone }) => {
      render(
        <Table
          columns={toColumns({ timeZone })}
          response={JUST_AFTER_MIDNIGHT}
        />,
      );

      expect(cellText()).toBe(expected);
    },
  );

  it.each(
    ['America/New_York', 'UTC', 'Asia/Tokyo'].flatMap((runtimeZone) => [
      { date: undefined, runtimeZone },
      { date: { timeZone: 'America/New_York' }, runtimeZone },
      { date: { timeZone: 'Asia/Tokyo' }, runtimeZone },
    ]),
  )(
    'shows and filters a day without a time as that day, with $date on the column and a runtime in $runtimeZone',
    ({ date, runtimeZone }) => {
      vi.stubEnv('TZ', runtimeZone);
      renderFilteredOnNewYear({
        columns: toColumns(date),
        response: [
          { startedAt: '2025-12-31' },
          { startedAt: '2026-01-01' },
          { startedAt: '2026-01-02' },
        ],
      });

      expect(cellText()).toBe('Jan 1, 2026');
    },
  );

  it('renders an empty cell for an invalid Date', () => {
    render(
      <Table
        columns={toColumns({ timeZone: 'UTC' })}
        response={[{ startedAt: new Date('not-a-date') as unknown as string }]}
      />,
    );

    expect(cellText()).toBe('');
  });

  it("gives a cell renderer the column's zone and time", () => {
    const columns = toColumns({
      timeStyle: 'short',
      timeZone: 'Asia/Tokyo',
    }).map((column) => ({ ...column, cell: { kind: 'text', params: {} } }));

    render(<Table columns={columns} response={JUST_AFTER_MIDNIGHT} />);

    expect(cellText()).toBe('Jan 1, 2026, 9:30 AM');
  });

  it('hydrates without a difference when the browser is in another zone', async () => {
    const onRecoverableError = vi.fn();
    const logError = vi.spyOn(console, 'error');
    const tree = (
      <Table
        columns={toColumns({ timeStyle: 'short', timeZone: 'UTC' })}
        layout='static'
        response={JUST_AFTER_MIDNIGHT}
      />
    );

    vi.stubEnv('TZ', 'America/New_York');
    const serverZone = getRuntimeZone();
    const container = renderServerMarkup(tree);
    const before = cellText();

    vi.stubEnv('TZ', 'Asia/Tokyo');
    const root = await act(async () =>
      hydrateRoot(container, tree, { onRecoverableError }),
    );

    expect([serverZone, getRuntimeZone()]).toStrictEqual([
      'America/New_York',
      'Asia/Tokyo',
    ]);
    expect([before, cellText()]).toStrictEqual([
      'Jan 1, 2026, 12:30 AM',
      'Jan 1, 2026, 12:30 AM',
    ]);
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(logError).not.toHaveBeenCalled();
    act(() => {
      root.unmount();
    });
  });

  it.each([
    {
      date: { preset: 'long' },
      expected: ['January 1, 2026'],
      runtimeZone: 'America/New_York',
    },
    {
      date: { preset: 'short' },
      expected: ['1/1/26', '1/1/26', '1/1/26'],
      runtimeZone: 'Asia/Tokyo',
    },
    ...['America/New_York', 'Asia/Tokyo'].flatMap((runtimeZone) => [
      {
        date: { timeZone: 'UTC' },
        expected: ['Jan 1, 2026', 'Jan 1, 2026'],
        runtimeZone,
      },
      {
        date: { timeZone: 'Mars/Base' },
        expected: ['2026-01-01T04:30:00.000Z', '2026-01-01T05:30:00.000Z'],
        runtimeZone,
      },
    ]),
  ] as const)(
    'filters on the day a cell shows, with $date on the column and a runtime in $runtimeZone',
    ({ date, expected, runtimeZone }) => {
      vi.stubEnv('TZ', runtimeZone);

      renderFilteredOnNewYear({
        columns: toColumns(date),
        response: AROUND_NEW_YEAR,
      });

      expect(
        screen
          .getAllByTestId('table-body-cell')
          .map((cell) => cell.textContent),
      ).toStrictEqual(expected);
    },
  );
});
