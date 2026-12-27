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
});
