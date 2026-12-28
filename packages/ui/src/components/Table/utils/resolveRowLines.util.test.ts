import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { TABLE_PLACEHOLDER_ROW } from './isTablePlaceholderRow.util';
import { resolveRowLines } from './resolveRowLines.util';

type Save = {
  readonly after: readonly (string | undefined)[];
  readonly at: string;
  readonly field: readonly string[];
};

const AT: TableColumn<Save> = { key: 'at', label: 'Date' };
const FIELD: TableColumn<Save> = {
  key: 'field',
  label: 'Field',
  renderLines: ({ field }) => field,
};
const AFTER: TableColumn<Save> = {
  key: 'after',
  label: 'After',
  renderLines: ({ after }) => after,
};

const resolve = ({
  columns = [AT, FIELD, AFTER],
  hasFooter = false,
  isStructural = false,
  row,
}: {
  readonly columns?: readonly TableColumn<Save>[];
  readonly hasFooter?: boolean;
  readonly isStructural?: boolean;
  readonly row: Save;
}) => resolveRowLines({ columns, hasFooter, isStructural, row });

const rules = ({
  columns,
  row,
}: Pick<Parameters<typeof resolve>[0], 'columns' | 'row'>) =>
  resolve({ columns, row }).map(({ hasCardRule }) => hasCardRule);

describe('resolveRowLines', () => {
  it('spans a footer too, and leaves the end of the row to it', () => {
    const lines = resolve({
      columns: [AT, FIELD],
      hasFooter: true,
      row: { after: [], at: 'today', field: ['Price', 'Name'] },
    });

    expect(
      lines.map(({ cells }) => cells.map(({ place }) => place)),
    ).toStrictEqual([
      [
        { kind: 'spanning', rowSpan: 3 },
        { content: 'Price', index: 0, isLast: false, kind: 'line' },
      ],
      [{ content: 'Name', index: 1, isLast: false, kind: 'line' }],
    ]);
  });

  it('has as many lines as the longest list and spans the other columns over them', () => {
    expect(
      resolve({
        row: { after: ['12'], at: 'today', field: ['Price', 'Name'] },
      }),
    ).toStrictEqual([
      {
        cells: [
          { col: AT, place: { kind: 'spanning', rowSpan: 2 } },
          {
            col: FIELD,
            place: { content: 'Price', index: 0, isLast: false, kind: 'line' },
          },
          {
            col: AFTER,
            place: { content: '12', index: 0, isLast: false, kind: 'line' },
          },
        ],
        hasCardRule: true,
        key: 'line-0',
      },
      {
        cells: [
          {
            col: FIELD,
            place: { content: 'Name', index: 1, isLast: true, kind: 'line' },
          },
          {
            col: AFTER,
            place: { content: '', index: 1, isLast: true, kind: 'line' },
          },
        ],
        hasCardRule: true,
        key: 'line-1',
      },
    ]);
  });

  it('keeps one line, without a rule, for a row whose lists are empty', () => {
    const [line, ...others] = resolve({
      row: { after: [], at: 'today', field: [] },
    });

    expect(others).toStrictEqual([]);
    expect(line?.hasCardRule).toBe(false);
    expect(line?.cells.map(({ place }) => place)).toStrictEqual([
      { kind: 'spanning', rowSpan: 1 },
      { content: '', index: 0, isLast: true, kind: 'line' },
      { content: '', index: 0, isLast: true, kind: 'line' },
    ]);
  });

  it('draws no rule for a line that shows nothing in a card', () => {
    expect(
      rules({ row: { after: [], at: '', field: ['Price', ''] } }),
    ).toStrictEqual([true, false]);
    expect(
      rules({
        columns: [AT, { ...FIELD, compact: 'hidden' }, AFTER],
        row: { after: [undefined, '12'], at: '', field: ['Price', 'Name'] },
      }),
    ).toStrictEqual([false, true]);
  });

  it.each([
    {
      isStructural: true,
      name: 'a group row',
      row: { after: ['1', '2'], at: '', field: [] },
    },
    {
      isStructural: false,
      name: 'a placeholder row',
      row: {
        after: ['1', '2'],
        at: '',
        field: [],
        [TABLE_PLACEHOLDER_ROW]: true,
      },
    },
  ])('gives $name one line and asks no column for its lines', (args) => {
    expect(
      resolve(args).map(({ cells }) => cells.map(({ place }) => place)),
    ).toStrictEqual([
      [AT, FIELD, AFTER].map(() => ({ kind: 'spanning', rowSpan: 1 })),
    ]);
  });
});
