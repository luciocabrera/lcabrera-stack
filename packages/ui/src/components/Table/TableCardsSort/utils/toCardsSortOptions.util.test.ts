import { describe, expect, it } from 'vite-plus/test';

import { toCardsSortOptions } from './toCardsSortOptions.util';

type Row = {
  readonly amount: number;
  readonly name: string;
  readonly note: string;
};

describe('toCardsSortOptions', () => {
  it('lists the empty choice, then each sortable column in the order given', () => {
    expect(
      toCardsSortOptions<Row>({
        columns: [
          { key: 'name', label: 'Name' },
          { isSortable: false, key: 'note', label: 'Note' },
          { key: 'actions', label: 'Actions' },
          { compact: 'hidden', key: 'amount', label: 'Amount' },
        ],
        noneLabel: 'None',
      }),
    ).toStrictEqual([
      { label: 'None', value: '' },
      { label: 'Name', value: 'name' },
      { label: 'Amount', value: 'amount' },
    ]);
  });

  it('lists the empty choice alone when no column is sortable', () => {
    expect(
      toCardsSortOptions<Row>({
        columns: [{ isSortable: false, key: 'note', label: 'Note' }],
        noneLabel: 'None',
      }),
    ).toStrictEqual([{ label: 'None', value: '' }]);
  });

  it('adds a column the table is sorted by when it is hidden or offers no sort', () => {
    expect(
      toCardsSortOptions<Row>({
        columns: [
          { key: 'name', label: 'Name' },
          { isSortable: false, key: 'note', label: 'Note' },
        ],
        hiddenColumns: [{ key: 'amount', label: 'Amount' }],
        noneLabel: 'None',
        sorting: [
          { columnKey: 'amount', direction: 'asc' },
          { columnKey: 'note', direction: 'asc' },
        ],
      }),
    ).toStrictEqual([
      { label: 'None', value: '' },
      { label: 'Name', value: 'name' },
      { label: 'Note', value: 'note' },
      { label: 'Amount', value: 'amount' },
    ]);
  });

  it('leaves out a hidden column the table is not sorted by', () => {
    expect(
      toCardsSortOptions<Row>({
        columns: [{ key: 'name', label: 'Name' }],
        hiddenColumns: [{ key: 'amount', label: 'Amount' }],
        noneLabel: 'None',
      }),
    ).toStrictEqual([
      { label: 'None', value: '' },
      { label: 'Name', value: 'name' },
    ]);
  });
});
