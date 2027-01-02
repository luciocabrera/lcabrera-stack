import { describe, expect, it } from 'vite-plus/test';

import { getTableWidthsFromCookie } from './getTableWidthsFromCookie.util';
import { parseTableWidths } from './parseTableWidths.util';
import { readTableWidths } from './readTableWidths.util';
import { serializeTableWidths } from './serializeTableWidths.util';
import { MAX_TABLE_WIDTHS_LENGTH } from './tableWidths.constants';
import { toShortHash } from './toShortHash.util';
import { withTableWidths } from './withTableWidths.util';

const COLUMN_KEYS = Array.from({ length: 10 }, (_, index) => `column${index}`);

const WIDTHS = Object.fromEntries(
  COLUMN_KEYS.map((key, index) => [key, 100.25 + index]),
);

const saveTables = (count: number) =>
  Array.from({ length: count }, (_, index) => `table-${index}`).reduce(
    (saved: readonly string[], tableKey) =>
      withTableWidths({ saved, tableKey, widths: WIDTHS }),
    [],
  );

type ReadTableArgs = {
  readonly saved: readonly string[];
  readonly tableKey: string;
};

const readTable = ({ saved, tableKey }: ReadTableArgs) =>
  readTableWidths({ columnKeys: COLUMN_KEYS, saved, tableKey });

describe('saved table widths', () => {
  it('gives each table its own widths back, to a 64th of a pixel', () => {
    const orders = withTableWidths({
      saved: undefined,
      tableKey: 'orders',
      widths: { day: 80.015625, name: 294.625 },
    });
    const saved = withTableWidths({
      saved: orders,
      tableKey: 'people',
      widths: { name: 1500 },
    });
    const columnKeys = ['name', 'day', 'other'];

    expect(
      readTableWidths({ columnKeys, saved, tableKey: 'orders' }),
    ).toStrictEqual({ day: 80.015625, name: 294.625 });
    expect(
      readTableWidths({ columnKeys, saved, tableKey: 'people' }),
    ).toStrictEqual({ name: 1500 });
  });

  it.each([undefined, []])('reads nothing from %s', (saved) => {
    expect(
      readTableWidths({ columnKeys: ['name'], saved, tableKey: 'orders' }),
    ).toStrictEqual({});
  });

  it('keeps a width it cannot write in full at the largest it can', () => {
    const saved = withTableWidths({
      saved: [],
      tableKey: 'orders',
      widths: { name: 99_999 },
    });

    expect(saved[0]?.slice(-4)).toBe('zzzz');
    expect(parseTableWidths(serializeTableWidths(saved))).toStrictEqual(saved);
  });

  it('leaves out a column whose width could not be measured', () => {
    const saved = withTableWidths({
      saved: [],
      tableKey: 'orders',
      widths: { day: 80, name: Number.NaN },
    });

    expect(
      readTableWidths({
        columnKeys: ['name', 'day'],
        saved,
        tableKey: 'orders',
      }),
    ).toStrictEqual({ day: 80 });
  });

  it('takes a table without widths out and leaves the others', () => {
    const saved = saveTables(2);

    expect(
      withTableWidths({ saved, tableKey: 'table-0', widths: {} }),
    ).toStrictEqual(saved.slice(0, 1));
  });

  it('puts the table changed last in front, once', () => {
    const saved = withTableWidths({
      saved: saveTables(3),
      tableKey: 'table-0',
      widths: { column0: 50 },
    });

    expect(saved).toHaveLength(3);
    expect(
      readTable({ saved: saved.slice(0, 1), tableKey: 'table-0' }),
    ).toStrictEqual({
      column0: 50,
    });
  });

  it('has room for twenty tables of ten columns, and then drops the oldest', () => {
    expect(saveTables(20)).toHaveLength(20);

    const saved = saveTables(40);
    const { length } = serializeTableWidths(saved);

    expect(length).toBeLessThanOrEqual(MAX_TABLE_WIDTHS_LENGTH);
    expect(length).toBeGreaterThan(MAX_TABLE_WIDTHS_LENGTH - 90);
    expect(readTable({ saved, tableKey: 'table-39' })).toStrictEqual(WIDTHS);
    expect(readTable({ saved, tableKey: 'table-0' })).toStrictEqual({});
  });

  it('keeps a value that is exactly as long as the cookie may be', () => {
    const [first = '', ...others] = [62, 62, 62, 61].map(
      (count, index) => `${index}`.repeat(5) + 'bbbbcccc'.repeat(count),
    );
    const value = serializeTableWidths([first, ...others]);
    const saved = withTableWidths({
      saved: others,
      tableKey: 'orders',
      widths: Object.fromEntries(
        Array.from({ length: 62 }, (_, index) => [`column${index}`, 100]),
      ),
    });

    expect(value).toHaveLength(MAX_TABLE_WIDTHS_LENGTH);
    expect(parseTableWidths(value)).toStrictEqual([first, ...others]);
    expect(saved).toHaveLength(4);
    expect(serializeTableWidths(saved)).toHaveLength(MAX_TABLE_WIDTHS_LENGTH);
  });

  it('reads its cookie under the name of the app', () => {
    const saved = saveTables(2);
    const value = serializeTableWidths(saved);

    expect(
      getTableWidthsFromCookie({ cookieHeader: `a=1; table-widths=${value}` }),
    ).toStrictEqual(saved);
    expect(
      getTableWidthsFromCookie({
        appId: 'shop',
        cookieHeader: `table-widths=${value}`,
      }),
    ).toBeUndefined();
    expect(getTableWidthsFromCookie({})).toBeUndefined();
  });

  it.each([
    undefined,
    '',
    'orders',
    'aaaaa',
    'aaaaabbbbccc',
    'aaaaabbbbccccd',
    'aaaaabbbbcccc.aaaaa',
    'aaaaabbbbcccc.',
    'aaaaabbbbcccC',
    'aaaaabbbbccccddddeeeE',
    'Aaaaabbbbccccddddeeee',
    `aaaaa${'b'.repeat(MAX_TABLE_WIDTHS_LENGTH + 3)}`,
  ])('refuses the value %s', (value) => {
    expect(parseTableWidths(value)).toBeUndefined();
  });
});

describe('toShortHash', () => {
  it.each([
    { text: 'name', wanted: 4 },
    { text: '', wanted: 5 },
    { text: 'ñandú', wanted: 9 },
  ])('writes "$text" in $wanted characters', ({ text, wanted }) => {
    const hash = toShortHash({ length: wanted, text });

    expect(hash).toHaveLength(wanted);
    expect(hash).toMatch(/^[\da-z]+$/u);
  });

  it('differs with the order of the letters', () => {
    expect(toShortHash({ length: 5, text: 'ab' })).not.toBe(
      toShortHash({ length: 5, text: 'ba' }),
    );
  });
});
