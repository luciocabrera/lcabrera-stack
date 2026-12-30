// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type {
  StandardSchemaV1,
  TableCellRenderer,
  TableColumn,
} from '#ui/components/Table/Table.types';
import type { TableRouteDisplayProps } from '#ui/components/TableRouteView/TableRouteView.types';

import { AppProviders } from '#ui/components/AppProviders';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { TableGroupDetailsView } from './TableGroupDetailsView.component';

type Page = { readonly data: readonly Row[]; readonly hasMore: boolean };

type Row = { readonly id: number; readonly state: string };

const PAGE: Page = { data: [{ id: 1, state: 'held' }], hasMore: false };

const COLUMNS: TableColumn<Row>[] = [
  { dataType: 'number', isPrimaryKey: true, key: 'id', label: 'ID' },
  {
    cell: { kind: 'state', params: {} },
    dataType: 'string',
    key: 'state',
    label: 'State',
  },
];

const BADGE_COLUMNS: TableColumn<Row>[] = [
  {
    cell: {
      kind: 'badge',
      params: { rules: [{ equals: 'held', tone: 'held' }] },
    },
    dataType: 'string',
    key: 'state',
    label: 'State',
  },
];

const anyParams: StandardSchemaV1<object> = {
  '~standard': {
    validate: () => ({ value: {} }),
    vendor: 'test',
    version: 1,
  },
};

const STATE_RENDERER: TableCellRenderer<object> = {
  kind: 'state',
  params: anyParams,
  render: ({ value }) => <mark>{`On ${String(value)}`}</mark>,
};

const dialogMocksRef = { current: { restore: () => {} } };

const renderDetails = async ({
  columns = COLUMNS,
  props = {},
}: {
  readonly columns?: TableColumn<Row>[];
  readonly props?: TableRouteDisplayProps<Row, Page>;
}) => {
  const element = (
    <AppProviders>
      <TableGroupDetailsView<Row, Page>
        {...props}
        closePath='/'
        fetchPage={vi.fn<() => Promise<Page>>(async () => PAGE)}
      />
    </AppProviders>
  );
  const Stub = createRoutesStub([
    {
      Component: () => element,
      loader: () => ({
        columnsState: createEmptyColumnsState({ columns }),
        dataPromise: Promise.resolve(PAGE),
        metaState: {
          persistenceKey: 'group-details-display',
          title: { plural: 'Rows', singular: 'Row' },
        },
      }),
      path: '/group',
    },
  ]);

  render(<Stub initialEntries={['/group?group=token']} />);

  const dialog = within(await screen.findByRole('dialog', { name: 'Group' }));

  await dialog.findAllByText(/held/u);

  return dialog;
};

beforeEach(() => {
  dialogMocksRef.current = mockDialogElement();
});

afterEach(() => {
  cleanup();
  dialogMocksRef.current.restore();
});

describe('TableGroupDetailsView display', () => {
  it('draws a cell through the renderer of the grid', async () => {
    const dialog = await renderDetails({
      props: { cellRenderers: [STATE_RENDERER] },
    });

    expect(dialog.getByText('On held').tagName).toBe('MARK');
  });

  it('draws the plain value without renderers', async () => {
    const dialog = await renderDetails({});

    expect(dialog.queryByText('On held')).toBeNull();
    expect(dialog.getByText('held')).toBeDefined();
  });

  it('colours a badge from the palette of the grid', async () => {
    const dialog = await renderDetails({
      columns: BADGE_COLUMNS,
      props: {
        cellPalette: {
          held: {
            dark: { background: 'rgb(5 5 5)', text: 'rgb(6 6 6)' },
            light: { background: 'rgb(50 50 50)', text: 'rgb(60 60 60)' },
          },
        },
      },
    });

    expect(
      dialog.getByTestId('table-cell-badge').getAttribute('style'),
    ).toContain('rgb(50 50 50)');
  });

  it('shows the actions and the layout it is given', async () => {
    const dialog = await renderDetails({
      props: {
        actions: <button type='button'>Export</button>,
        features: { toolbar: true },
        layout: 'static',
      },
    });

    expect(dialog.getByRole('button', { name: 'Export' })).toBeDefined();
    expect(dialog.getByRole('table')).toBeDefined();
    expect(dialog.queryByRole('grid')).toBeNull();
  });
});
