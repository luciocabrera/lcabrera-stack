// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  ColumnFiltersState,
  TableColumn,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';

import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { TableHeader } from '#ui/components/Table/TableHeader';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { GroupedTableTestShell } from '#ui/utils/tests/groupedTableTestShell.util';

type TestRow = Record<string, unknown>;

const GROUP_DETAILS_PATH = '/orders/group';

const columns: TableColumn<TestRow>[] = [
  { isPrimaryKey: true, key: 'order_id', label: 'Order' },
  { key: 'customer_type', label: 'Customer Type' },
  { key: 'status', label: 'Status' },
];

const groupRowOf = (summary: Partial<TableGroupRowSummary>): TestRow => ({
  [TABLE_GROUP_ROW_FIELD]: {
    aggregates: [],
    count: 4,
    isSubtotal: false,
    path: [
      { columnKey: 'customer_type', label: 'Business', value: 'Business' },
      { columnKey: 'status', label: 'Shipped', value: 'Shipped' },
    ],
    ...summary,
  },
});

type HarnessProps = {
  readonly columnFilters?: ColumnFiltersState<TestRow>;
  readonly groupDetailsPath?: string;
  readonly groupingKeys: readonly string[];
  readonly hasDefaultFilters?: boolean;
  readonly rows: readonly TestRow[];
};

const Harness = ({
  columnFilters,
  groupDetailsPath,
  groupingKeys,
  hasDefaultFilters,
  rows,
}: HarnessProps) => (
  <NotificationProvider>
    <GroupedTableTestShell
      {...(columnFilters !== undefined && { columnFilters })}
      columns={columns}
      data={rows}
      groupingState={{ keys: groupingKeys }}
      header={<TableHeader />}
      metaState={{
        title: { plural: 'Orders', singular: 'Order' },
        ...(groupDetailsPath !== undefined && { groupDetailsPath }),
        ...(hasDefaultFilters !== undefined && { hasDefaultFilters }),
      }}
    />
  </NotificationProvider>
);

const renderGrid = ({
  groupDetailsPath = GROUP_DETAILS_PATH,
  groupingKeys = ['customer_type', 'status'],
  initialEntry = '/',
  rows,
  ...seed
}: Pick<HarnessProps, 'columnFilters' | 'hasDefaultFilters'> & {
  readonly groupDetailsPath?: string;
  readonly groupingKeys?: readonly string[];
  readonly initialEntry?: string;
  readonly rows: readonly TestRow[];
}) =>
  render(
    <RouterProvider
      router={createMemoryRouter(
        [
          {
            element: (
              <Harness
                {...seed}
                groupingKeys={groupingKeys}
                rows={rows}
                {...(groupDetailsPath !== '' && { groupDetailsPath })}
              />
            ),
            path: '/',
          },
          { element: <div />, path: GROUP_DETAILS_PATH },
          { action: () => ({ ok: true }), path: '/_action/persist-cookie' },
        ],
        { initialEntries: [initialEntry] },
      )}
    />,
  );

const detailsLink = () => screen.queryByTestId('table-group-details-link');

const paramsOf = (href: null | string | undefined) =>
  new URL(typeof href === 'string' ? href : '', 'http://table.test')
    .searchParams;

afterEach(cleanup);

describe('opening a group from the grid', () => {
  it('links the innermost key to the group-details route', () => {
    renderGrid({ rows: [groupRowOf({})] });

    const link = detailsLink();

    expect(link).not.toBeNull();
    expect(
      new URL(link?.getAttribute('href') ?? '', 'http://table.test'),
    ).toMatchObject({ pathname: GROUP_DETAILS_PATH });
  });

  it('names the whole group path in the link', () => {
    renderGrid({ rows: [groupRowOf({})] });

    const group = paramsOf(detailsLink()?.getAttribute('href')).get('group');

    expect(JSON.parse(group ?? '{}')).toStrictEqual({
      isSubtotal: false,
      keys: ['customer_type', 'status'],
      path: [
        { columnKey: 'customer_type', value: 'Business' },
        { columnKey: 'status', value: 'Shipped' },
      ],
    });
  });

  it('carries the list filters the group was counted under', () => {
    renderGrid({
      initialEntry: '/?filters=%7B%22status%22%3A1%7D',
      rows: [groupRowOf({})],
    });

    expect(paramsOf(detailsLink()?.getAttribute('href')).get('filters')).toBe(
      '{"status":1}',
    );
  });

  it('carries the route’s default filters the group was counted under when the URL names none', () => {
    renderGrid({
      columnFilters: {
        status: { operator: 'contains', type: 'text', value: 'Ship' },
      },
      hasDefaultFilters: true,
      rows: [groupRowOf({})],
    });

    const params = paramsOf(detailsLink()?.getAttribute('href'));

    expect(params.get('nested.filters')).toBe('{"status":["ct","Ship"]}');
    expect(params.has('filters')).toBe(false);
  });

  it('seeds nothing from the grid’s filters on a route without default filters', () => {
    renderGrid({
      columnFilters: {
        status: { operator: 'contains', type: 'text', value: 'Ship' },
      },
      rows: [groupRowOf({})],
    });

    expect(
      paramsOf(detailsLink()?.getAttribute('href')).has('nested.filters'),
    ).toBe(false);
  });

  it('adds no tab stop to the grid', () => {
    renderGrid({ rows: [groupRowOf({})] });

    expect(detailsLink()?.getAttribute('tabindex')).toBe('-1');
  });

  it('links the innermost level only, not every key cell on the row', () => {
    renderGrid({ rows: [groupRowOf({})] });

    expect(screen.getAllByTestId('table-group-details-link')).toHaveLength(1);
  });

  it('offers no link on a subtotal', () => {
    renderGrid({ rows: [groupRowOf({ isSubtotal: true })] });

    expect(detailsLink()).toBeNull();
  });

  it('offers no link on an outer level', () => {
    renderGrid({
      rows: [
        groupRowOf({
          path: [
            {
              columnKey: 'customer_type',
              label: 'Business',
              value: 'Business',
            },
          ],
        }),
      ],
    });

    expect(detailsLink()).toBeNull();
  });

  it('still renders the key text where the route serves no group details', () => {
    renderGrid({ groupDetailsPath: '', rows: [groupRowOf({})] });

    expect(detailsLink()).toBeNull();
    expect(screen.getAllByText('Shipped').length).toBeGreaterThan(0);
  });
});
