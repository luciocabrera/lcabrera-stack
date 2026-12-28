import { describe, expect, it } from 'vite-plus/test';

import { resolveCellRowSpan } from './resolveCellRowSpan.util';

describe('resolveCellRowSpan', () => {
  it('spans only a cell that stands beside more than one line', () => {
    expect(resolveCellRowSpan({ kind: 'spanning', rowSpan: 2 })).toBe(2);
    expect(resolveCellRowSpan({ kind: 'spanning', rowSpan: 1 })).toBe(
      undefined,
    );
    expect(
      resolveCellRowSpan({ content: '', index: 0, isLast: true, kind: 'line' }),
    ).toBe(undefined);
    expect(resolveCellRowSpan(undefined)).toBe(undefined);
  });
});
