// @vitest-environment jsdom

import type { ComponentType } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  StandardSchemaV1,
  TableCellPalette,
  TableCellRenderer,
  TableColumn,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';

import { TableRouteView } from './TableRouteView.component';

type Page = {
  readonly data: readonly Row[];
  readonly hasMore: boolean;
};

type Row = {
  readonly id: number;
  readonly state: string;
  readonly status: string;
};

type StatusParams = { readonly prefix: string };

const ROWS: readonly Row[] = [
  { id: 1, state: 'held', status: 'open' },
  { id: 2, state: 'late', status: 'closed' },
];

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  {
    cell: { kind: 'status', params: { prefix: 'is' } },
    dataType: 'string',
    key: 'status',
    label: 'Status',
  },
  {
    cell: {
      kind: 'badge',
      params: {
        rules: [
          { equals: 'held', tone: 'held' },
          { equals: 'late', tone: 'late' },
        ],
      },
    },
    dataType: 'string',
    key: 'state',
    label: 'State',
  },
];

const LOADER_PALETTE: TableCellPalette = {
  held: {
    dark: { background: 'rgb(1 1 1)', text: 'rgb(2 2 2)' },
    light: { background: 'rgb(10 10 10)', text: 'rgb(20 20 20)' },
  },
  late: {
    dark: { background: 'rgb(3 3 3)', text: 'rgb(4 4 4)' },
    light: { background: 'rgb(30 30 30)', text: 'rgb(40 40 40)' },
  },
};

const PROP_PALETTE: TableCellPalette = {
  held: {
    dark: { background: 'rgb(5 5 5)', text: 'rgb(6 6 6)' },
    light: { background: 'rgb(50 50 50)', text: 'rgb(60 60 60)' },
  },
};

const statusParams: StandardSchemaV1<StatusParams> = {
  '~standard': {
    validate: (value) => ({ value: value as StatusParams }),
    vendor: 'test',
    version: 1,
  },
};

const STATUS_RENDERER: TableCellRenderer<StatusParams> = {
  kind: 'status',
  params: statusParams,
  render: ({ params: { prefix }, value }) => (
    <span data-testid='status-cell'>{`${prefix} ${String(value)}`}</span>
  ),
};

const WithoutProps = () => (
  <AppProviders>
    <TableRouteView<Row, Page> />
  </AppProviders>
);

const WithRenderers = () => (
  <AppProviders>
    <TableRouteView<Row, Page> cellRenderers={[STATUS_RENDERER]} />
  </AppProviders>
);

const WithPalette = () => (
  <AppProviders>
    <TableRouteView<Row, Page> cellPalette={PROP_PALETTE} />
  </AppProviders>
);

const renderRoute = async (Component: ComponentType) => {
  const dataPromise = Promise.resolve<Page>({ data: ROWS, hasMore: false });
  const Stub = createRoutesStub([
    {
      Component,
      loader: () => ({
        columnsState: {
          ...createEmptyColumnsState({ columns: COLUMNS }),
          cellPalette: LOADER_PALETTE,
        },
        dataPromise,
        metaState: {
          persistenceKey: 'route-view-cells',
          title: { plural: 'Rows', singular: 'Row' },
        },
      }),
      path: '/',
    },
  ]);

  render(<Stub />);
  await screen.findAllByRole('gridcell');
};

const textsOf = (testId: string) =>
  screen.getAllByTestId(testId).map((node) => node.textContent);

const badgeStyles = () =>
  screen
    .getAllByTestId('table-cell-badge')
    .map((node) => node.getAttribute('style') ?? '');

afterEach(cleanup);

describe('TableRouteView cell rendering', () => {
  it('draws a column through a renderer passed as a prop', async () => {
    await renderRoute(WithRenderers);

    expect(textsOf('status-cell')).toStrictEqual(['is open', 'is closed']);
  });

  it('draws the dataType default for a renderer kind no prop registers', async () => {
    await renderRoute(WithoutProps);

    expect(screen.queryByTestId('status-cell')).toBeNull();
    expect(
      screen.getAllByRole('gridcell').map((node) => node.textContent),
    ).toContain('open');
  });

  it('colours a tone from the loader palette when no prop is given', async () => {
    await renderRoute(WithoutProps);

    const [held, late] = badgeStyles();

    expect(held).toContain('rgb(10 10 10)');
    expect(late).toContain('rgb(30 30 30)');
  });

  it('lets a prop palette entry win over the loader entry of the same name, tone by tone', async () => {
    await renderRoute(WithPalette);

    const [held, late] = badgeStyles();

    expect(held).toContain('rgb(50 50 50)');
    expect(held).not.toContain('rgb(10 10 10)');
    expect(late).toContain('rgb(30 30 30)');
  });
});
