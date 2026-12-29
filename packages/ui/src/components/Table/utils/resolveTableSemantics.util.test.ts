import { describe, expect, it } from 'vite-plus/test';

import { resolveTableSemantics } from './resolveTableSemantics.util';

const FOCUS = { onFocus: 'focus', tabIndex: 0 };

describe('resolveTableSemantics', () => {
  it('gives a static table its role and nothing a grid carries', () => {
    expect(
      resolveTableSemantics({
        gridFocusProps: FOCUS,
        hasFooter: false,
        hasUnloadedRows: false,
        isLoading: false,
        isTreeGrid: true,
        layout: 'static',
        totalRows: 4,
      }),
    ).toStrictEqual({ role: 'table' });
  });

  it('gives a static table the full number of rows while some are left to load', () => {
    expect(
      resolveTableSemantics({
        gridFocusProps: FOCUS,
        hasFooter: true,
        hasUnloadedRows: true,
        isLoading: false,
        isTreeGrid: false,
        layout: 'static',
        totalRows: 4,
      }),
    ).toStrictEqual({ 'aria-rowcount': 6, role: 'table' });
  });

  it('gives a virtual grid its focus props and a row count that counts the header', () => {
    expect(
      resolveTableSemantics({
        gridFocusProps: FOCUS,
        hasFooter: false,
        hasUnloadedRows: false,
        isLoading: false,
        isTreeGrid: false,
        layout: 'virtual',
        totalRows: 4,
      }),
    ).toStrictEqual({ ...FOCUS, 'aria-rowcount': 5, role: 'grid' });
  });
});
