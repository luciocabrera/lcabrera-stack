// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  TableColumn,
  TableLayoutMode,
} from '#ui/components/Table/Table.types';

import { AppProviders } from '#ui/components/AppProviders';
import { TABLE_GROUP_ROW_FIELD } from '#ui/components/Table/Table.constants';
import { createEmptyColumnsState } from '#ui/components/Table/utils/createEmptyColumnsState.util';
import { renderGroupedTableRoute } from '#ui/utils/tests/renderGroupedTableRoute.util';

import { TableLayout } from './TableLayout';

type RenderArgs = {
  readonly layout?: TableLayoutMode;
};

type Row = Record<string, unknown>;

const COLUMNS: readonly TableColumn<Row>[] = [
  { dataType: 'string', key: 'place', label: 'Place' },
  { dataType: 'string', key: 'state', label: 'State', width: 145 },
  { dataType: 'number', key: 'paid', label: 'Paid' },
  { dataType: 'number', key: 'due', label: 'Due', minWidth: 90 },
];

const SUMS = [
  { columnKey: 'paid', fn: 'sum' },
  { columnKey: 'due', fn: 'sum' },
] as const;

const toPath = (keys: readonly string[]) =>
  keys.map((columnKey) => ({ columnKey, label: 'North', value: 'North' }));

const renderReport = async ({ layout = 'static' }: RenderArgs) => {
  const keys = ['place', 'state'];
  const rows: Promise<readonly Row[]> = Promise.resolve([
    {
      [TABLE_GROUP_ROW_FIELD]: {
        aggregates: SUMS.map((entry) => ({ ...entry, value: 4 })),
        count: 4,
        isSubtotal: false,
        path: toPath(keys),
      },
    },
  ]);

  await act(async () => {
    renderGroupedTableRoute(
      <AppProviders>
        <TableLayout<Row, readonly Row[]>
          columnsState={createEmptyColumnsState({ columns: COLUMNS })}
          dataPromise={rows}
          features={{ resize: true, sortSign: false }}
          groupingState={{ aggregates: SUMS, keys }}
          layout={layout}
          metaState={{ persistenceKey: 'measure-widths' }}
        />
      </AppProviders>,
    );
    await rows;
  });
};

const minWidthsOf = () =>
  screen
    .getAllByRole('columnheader')
    .map((header) => header.style.getPropertyValue('--x-minWidth'));

afterEach(cleanup);

describe('the widths of a grouped table', () => {
  it('let a sum start narrow and a group take the width its app gives', async () => {
    await renderReport({});

    expect(minWidthsOf()).toStrictEqual(['200px', '145px', '60px', '90px']);
  });

  it('leave the group columns pinned when a reader resizes a sum', async () => {
    await renderReport({});
    const pinSides = () =>
      screen
        .getAllByRole('columnheader')
        .map((header) => header.dataset['pinSide']);

    fireEvent.keyDown(
      within(screen.getByRole('columnheader', { name: 'Paid Sum' })).getByRole(
        'separator',
      ),
      { key: 'ArrowRight' },
    );

    expect(pinSides()).toStrictEqual(['left', 'left', undefined, undefined]);
  });

  it('keep room for the values where columns do not grow with them', async () => {
    await renderReport({ layout: 'virtual' });

    expect(minWidthsOf()).toStrictEqual(['200px', '200px', '200px', '200px']);
  });
});
