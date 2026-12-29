import { describe, expect, it } from 'vite-plus/test';

import { resolveColumnWidth } from './resolveColumnWidth.util';

describe('resolveColumnWidth', () => {
  it('starts an unsized column at its start width', () => {
    expect(resolveColumnWidth({ column: { minWidth: 80, width: 120 } })).toBe(
      120,
    );
  });

  it('gives a sized column the size the reader chose', () => {
    expect(
      resolveColumnWidth({ column: { minWidth: 80 }, sizedWidth: 200 }),
    ).toBe(200);
  });

  it('keeps a stored size from going under the minimum', () => {
    expect(
      resolveColumnWidth({ column: { minWidth: 80 }, sizedWidth: 40 }),
    ).toBe(80);
  });
});
