// @vitest-environment jsdom

import type { DateFormatOptions } from '@lcabrera/utils/formatters/formatters.types';

import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { TableHeader } from '#ui/components/Table/TableHeader';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { groupedColumnAxisFixture } from '#ui/utils/tests/groupedColumnAxisFixture.util';
import { GroupedTableTestShell } from '#ui/utils/tests/groupedTableTestShell.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

type HarnessProps = {
  readonly date?: DateFormatOptions;
  readonly locale?: string;
  readonly nextDate?: DateFormatOptions;
};

const GROUPING_STATE = {
  aggregates: groupedColumnAxisFixture.aggregates,
  columnAxis: 'sold_on',
  keys: groupedColumnAxisFixture.groupingKeys,
};

const ROWS = [
  {
    [TABLE_GROUP_ROW_FIELD]: {
      aggregates: [
        {
          alias: 'sum_total_amount_c0',
          axis: { value: new Date('2026-01-01T00:30:00Z') },
          columnKey: 'total_amount',
          fn: 'sum',
          value: '100',
        },
      ],
      count: 1,
      isSubtotal: false,
      path: [
        { columnKey: 'customer_type', label: 'Business', value: 'Business' },
      ],
    },
  },
] as readonly Record<string, unknown>[];

const toColumns = (
  date?: DateFormatOptions,
): TableColumn<Record<string, unknown>>[] => [
  ...groupedColumnAxisFixture.columns,
  { dataType: 'date', format: { date }, key: 'sold_on', label: 'Sold On' },
];

const Harness = ({ date, locale, nextDate }: HarnessProps) => {
  const [columns, setColumns] = useState(() => toColumns(date));

  const handleClick = () => {
    setColumns(toColumns(nextDate));
  };

  return (
    <NotificationProvider>
      <button onClick={handleClick} type='button'>
        Change format
      </button>
      <GroupedTableTestShell
        columns={columns}
        data={ROWS}
        groupingState={GROUPING_STATE}
        header={<TableHeader />}
        metaState={{ locale }}
      />
    </NotificationProvider>
  );
};

const expectAxisHeader = async (expected: string) => {
  await waitFor(() => {
    expect(
      screen.getAllByTestId('table-header-label').at(-1)?.textContent,
    ).toBe(expected);
  });
};

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe('a date column on the column axis', () => {
  it.each(['America/New_York', 'Asia/Tokyo'])(
    "heads its values in the column's own format, with a runtime in %s",
    async (runtimeZone) => {
      vi.stubEnv('TZ', runtimeZone);
      renderGroupedTableRoute(
        <Harness
          date={{ preset: 'long', timeStyle: 'short', timeZone: 'UTC' }}
        />,
      );

      await expectAxisHeader('January 1, 2026 at 12:30 AM');
    },
  );

  it.each([
    {
      after: 'Dec 31, 2025',
      before: 'Jan 1, 2026',
      locale: undefined,
      nextDate: { timeZone: 'America/New_York' },
    },
    {
      after: 'Jan 1, 2026',
      before: '1 ene 2026',
      locale: 'es',
      nextDate: { locale: 'en-US', timeZone: 'UTC' },
    },
  ])(
    'repaints $before as $after when only the format changes',
    async ({ after, before, locale, nextDate }) => {
      renderGroupedTableRoute(
        <Harness
          date={{ timeZone: 'UTC' }}
          locale={locale}
          nextDate={nextDate}
        />,
      );
      await expectAxisHeader(before);

      fireEvent.click(screen.getByRole('button', { name: 'Change format' }));

      await expectAxisHeader(after);
    },
  );
});
