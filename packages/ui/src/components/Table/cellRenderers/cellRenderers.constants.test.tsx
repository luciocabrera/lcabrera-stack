import { describe, expect, it } from 'vite-plus/test';

import type { TableCellRenderer } from '#ui/components/Table/Table.types';

import { TABLE_CELL_BUILT_IN_RENDERERS } from './cellRenderers.constants';

const builtIn = (kind: string) => {
  const renderer = TABLE_CELL_BUILT_IN_RENDERERS.find(
    (candidate) => candidate.kind === kind,
  );

  if (renderer?.toText === undefined) throw new Error(`no ${kind} text`);

  return renderer.toText;
};

const DELTA_PARAMS = {
  decrease: 'error',
  increase: 'success',
  unchanged: 'neutral',
};

const ARGS: Parameters<NonNullable<TableCellRenderer['toText']>>[0] = {
  formatted: '0.31',
  locale: 'en-US',
  params: DELTA_PARAMS,
  row: {},
  value: 0.31,
};

describe('the built-in renderers’ own text', () => {
  it.each(['badge', 'text'])('reads %s as its formatted default', (kind) => {
    expect(builtIn(kind)(ARGS)).toBe('0.31');
  });

  it('reads the text a formatted default draws as an element', () => {
    expect(builtIn('text')({ ...ARGS, formatted: <b>Yes</b> })).toBe('Yes');
  });

  it('reads no badge for an empty value', () => {
    expect(
      builtIn('badge')({ ...ARGS, formatted: '', value: null }),
    ).toBeUndefined();
  });

  it('reads a delta as its glyph and rounded magnitude', () => {
    expect(
      builtIn('delta')({
        ...ARGS,
        params: { ...(ARGS.params as object), precision: 1 },
      }),
    ).toBe('▲ 0.3');
  });

  it('reads a delta that is not a number as its formatted default', () => {
    expect(builtIn('delta')({ ...ARGS, formatted: 'n/a', value: 'n/a' })).toBe(
      'n/a',
    );
  });
});
