import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { resolveLinesFooterCells } from './resolveLinesFooterCells.util';

type Column = TableColumn<Record<string, unknown>>;

const plain = (key: string): Column => ({ key, label: key });
const line = (key: string): Column => ({
  ...plain(key),
  renderLines: () => ['one'],
});

describe('resolveLinesFooterCells', () => {
  it('is one cell across line columns that stand next to each other', () => {
    expect(
      resolveLinesFooterCells([
        plain('at'),
        line('field'),
        line('before'),
        line('after'),
        plain('note'),
      ]),
    ).toStrictEqual([{ colSpan: 3, hasContent: true, key: 'field' }]);
  });

  it('puts the content in the first group of columns, and leaves the next ones empty', () => {
    expect(
      resolveLinesFooterCells([
        line('field'),
        line('before'),
        plain('at'),
        line('after'),
      ]),
    ).toStrictEqual([
      { colSpan: 2, hasContent: true, key: 'field' },
      { colSpan: 1, hasContent: false, key: 'after' },
    ]);
  });
});
