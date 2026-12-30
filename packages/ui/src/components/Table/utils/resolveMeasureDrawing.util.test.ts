import { describe, expect, it } from 'vite-plus/test';

import { resolveMeasureDrawing } from './resolveMeasureDrawing.util';

const cell = { kind: 'euros', params: {} };

describe('resolveMeasureDrawing', () => {
  it.each(['avg', 'max', 'min', 'sum'] as const)(
    'draws %s as the source column draws a value',
    (fn) => {
      expect(
        resolveMeasureDrawing({ fn, source: { align: 'center', cell } }),
      ).toStrictEqual({ align: 'center', cell });
    },
  );

  it.each(['boolAnd', 'boolOr', 'count', 'countDistinct'] as const)(
    'takes nothing from the source for %s',
    (fn) => {
      expect(
        resolveMeasureDrawing({ fn, source: { align: 'center', cell } }),
      ).toStrictEqual({});
    },
  );

  it('sets no key the source leaves out', () => {
    expect(resolveMeasureDrawing({ fn: 'sum', source: {} })).toStrictEqual({});
  });
});
