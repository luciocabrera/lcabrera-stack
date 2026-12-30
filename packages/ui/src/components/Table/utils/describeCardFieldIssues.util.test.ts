import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { describeCardFieldIssues } from './describeCardFieldIssues.util';

type Row = Record<string, unknown>;

const COLUMNS: readonly TableColumn<Row>[] = [
  { key: 'name', label: 'Name' },
  { key: 'state', label: 'State' },
  { compact: 'hidden', key: 'id', label: 'Id' },
  {
    key: 'total',
    label: 'Total',
    measure: { columnKey: 'price', fn: 'sum' } as TableColumn<Row>['measure'],
  },
  { key: 'actions', label: 'Actions' },
];

describe('describeCardFieldIssues', () => {
  it('names a column the cards leave out', () => {
    expect(
      describeCardFieldIssues({
        cardFields: [{ columnKey: 'name' }],
        columns: COLUMNS,
      }),
    ).toStrictEqual([
      `[Table] column "state" is not in cardFields, so the cards do not show it. Set compact: 'hidden' on it if that is what you want.`,
    ]);
  });

  it('says nothing when every column has its place', () => {
    expect(
      describeCardFieldIssues({
        cardFields: [
          { columnKey: 'name' },
          { columnKey: 'state', render: () => 'x' },
        ],
        columns: COLUMNS,
      }),
    ).toStrictEqual([]);
  });

  it('says that a table with lines does not read them', () => {
    expect(
      describeCardFieldIssues({
        cardFields: [{ columnKey: 'name' }],
        columns: [...COLUMNS, { key: 'x', label: 'X', renderLines: () => [] }],
      }),
    ).toStrictEqual([
      '[Table] cardFields is not read, because a column has renderLines. The cards follow the compact of each column.',
    ]);
  });
});
