// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { AppProviders } from '#ui/components/AppProviders';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import type {
  TableColumn,
  TableGroupingState,
  TableGroupKeyValue,
  TableLayoutChoice,
} from './Table.types';

import { TABLE_GROUP_ROW_FIELD } from './Table.constants';
import { TableLayout } from './TableLayout';
import { createEmptyColumnsState } from './utils/createEmptyColumnsState.util';

type GroupArgs = {
  readonly count: number;
  readonly isSubtotal?: boolean;
  readonly path: readonly TableGroupKeyValue[];
};

type RenderGroupsArgs = {
  readonly groupingState?: Partial<TableGroupingState>;
  readonly look?: keyof typeof LOOKS;
  readonly rows?: readonly Row[];
};

type Row = Record<string, unknown>;

const LOOKS = {
  cards: { compactLayout: 'cards', layout: 'static' },
  static: { layout: 'static' },
  virtual: { layout: 'virtual' },
} as const satisfies Record<string, TableLayoutChoice<Row>>;

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'string', key: 'person', label: 'Person' },
  {
    cell: { kind: 'text', params: { weight: 'bold' } },
    dataType: 'string',
    key: 'status',
    label: 'Status',
  },
  { dataType: 'date', key: 'day', label: 'Day' },
];

const pathOf = (levels: Readonly<Record<string, null | string>>) =>
  Object.entries(levels).map(([columnKey, value]): TableGroupKeyValue => ({
    columnKey,
    label: value ?? '(empty)',
    value,
  }));

const groupOf = ({ count, isSubtotal = false, path }: GroupArgs): Row => ({
  [TABLE_GROUP_ROW_FIELD]: { aggregates: [], count, isSubtotal, path },
});

const PEOPLE: readonly Row[] = [
  groupOf({ count: 1234, path: pathOf({ person: 'Ana' }) }),
  groupOf({ count: 1, path: pathOf({ person: null }) }),
];

const renderGroups = async ({
  groupingState = { keys: ['person'] },
  look = 'static',
  rows = PEOPLE,
}: RenderGroupsArgs = {}) => {
  const dataPromise = Promise.resolve(rows);
  const element: ReactNode = (
    <AppProviders>
      <TableLayout<Row, readonly Row[]>
        columnsState={createEmptyColumnsState({ columns: COLUMNS })}
        dataPromise={dataPromise}
        groupingState={groupingState}
        metaState={{
          locale: 'en-GB',
          persistenceKey: 'group-row-count',
          title: { plural: 'Visits', singular: 'Visit' },
        }}
        {...LOOKS[look]}
      />
    </AppProviders>
  );
  await act(async () => {
    renderGroupedTableRoute(element);
    await dataPromise;
  });
};

const names = () =>
  screen.getAllByTestId('table-group-key-cell').map((cell) => {
    const count = within(cell).queryByTestId('table-group-row-count');

    return {
      name: cell.querySelector('[title]')?.textContent,
      read: count?.lastElementChild?.textContent,
      shown: count?.querySelector('[aria-hidden="true"]')?.textContent,
    };
  });

afterEach(cleanup);

describe('the number of rows beside the name of a group', () => {
  it.each(['static', 'cards', 'virtual'] as const)(
    'stands after a text and an empty key, and is read as rows: %s',
    async (look) => {
      await renderGroups({ look });

      expect(names()).toStrictEqual([
        { name: 'Ana', read: '1234 rows', shown: '(1,234)' },
        { name: '(empty)', read: '1 row', shown: '(1)' },
      ]);
    },
  );

  it('stands after a period and after a key a cell renderer draws', async () => {
    await renderGroups({
      groupingState: { keys: ['day'], periods: { day: 'month' } },
      rows: [groupOf({ count: 27, path: pathOf({ day: '2026-12' }) })],
    });
    expect(names()).toStrictEqual([
      { name: 'December 2026', read: '27 rows', shown: '(27)' },
    ]);

    cleanup();
    await renderGroups({
      groupingState: { keys: ['status'] },
      rows: [groupOf({ count: 3, path: pathOf({ status: 'Paid' }) })],
    });
    expect(names()).toStrictEqual([
      { name: 'Paid', read: '3 rows', shown: '(3)' },
    ]);
  });

  it('belongs to the group of the row, and also to a subtotal and the grand total', async () => {
    await renderGroups({
      groupingState: { keys: ['person', 'status'], mode: 'rollup' },
      rows: [
        groupOf({ count: 5, path: pathOf({ person: 'Ana', status: 'Paid' }) }),
        groupOf({
          count: 9,
          isSubtotal: true,
          path: pathOf({ person: 'Ana' }),
        }),
        groupOf({ count: 20, isSubtotal: true, path: [] }),
      ],
    });

    expect(names().map(({ name, shown }) => [name, shown])).toStrictEqual([
      ['Ana', undefined],
      ['Paid', '(5)'],
      ['Ana total', '(9)'],
      ['Grand total', '(20)'],
    ]);
  });

  it.each([
    { fn: 'count', shown: undefined },
    { fn: 'countDistinct', shown: '(1,234)' },
  ] as const)(
    'gives way to a chosen count and to no other calculation: $fn',
    async ({ fn, shown }) => {
      await renderGroups({
        groupingState: {
          aggregates: [
            { columnKey: 'day', fn: 'max' },
            { columnKey: 'status', fn },
          ],
          keys: ['person'],
        },
      });

      const [first] = names();

      expect(first?.name).toBe('Ana');
      expect(first?.shown).toBe(shown);
    },
  );
});
