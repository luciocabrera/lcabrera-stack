import { describe, expect, it } from 'vite-plus/test';

import { toCardsSortLines } from './toCardsSortLines.util';

const NONE = { label: 'None', value: '' };
const NAME = { label: 'Name', value: 'name' };
const AMOUNT = { label: 'Amount', value: 'amount' };
const STATE = { label: 'State', value: 'state' };
const OPTIONS = [NONE, NAME, AMOUNT, STATE];

const BY_AMOUNT = { columnKey: 'amount', direction: 'desc' } as const;
const BY_NAME = { columnKey: 'name', direction: 'asc' } as const;
const BY_STATE = { columnKey: 'state', direction: 'asc' } as const;

describe('toCardsSortLines', () => {
  it('gives one empty line and nothing to add while there is no sort', () => {
    expect(
      toCardsSortLines({ options: OPTIONS, sorting: [], sortMode: 'multiple' }),
    ).toStrictEqual({
      lines: [{ columnKey: '', options: OPTIONS, place: 1 }],
      nextColumnKey: undefined,
    });
  });

  it('leaves the columns of earlier lines and the empty choice out of a later line', () => {
    expect(
      toCardsSortLines({
        options: OPTIONS,
        sorting: [BY_AMOUNT, BY_NAME],
        sortMode: 'multiple',
      }),
    ).toStrictEqual({
      lines: [
        { ...BY_AMOUNT, options: OPTIONS, place: 1 },
        { ...BY_NAME, options: [NAME, STATE], place: 2 },
      ],
      nextColumnKey: 'state',
    });
  });

  it('has no column to add once each one is sorted', () => {
    expect(
      toCardsSortLines({
        options: OPTIONS,
        sorting: [BY_AMOUNT, BY_NAME, BY_STATE],
        sortMode: 'multiple',
      }).nextColumnKey,
    ).toBeUndefined();
  });

  it('gives one line and nothing to add in a table that sorts by one column', () => {
    expect(
      toCardsSortLines({
        options: OPTIONS,
        sorting: [BY_AMOUNT, BY_NAME],
        sortMode: 'single',
      }),
    ).toStrictEqual({
      lines: [{ ...BY_AMOUNT, options: OPTIONS, place: 1 }],
      nextColumnKey: undefined,
    });
  });
});
