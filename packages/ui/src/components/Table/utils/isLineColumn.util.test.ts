import { describe, expect, it } from 'vite-plus/test';

import { isLineColumn } from './isLineColumn.util';

const renderLines = () => ['one'];

describe('isLineColumn', () => {
  it('is a column with renderLines, unless it holds the row actions', () => {
    expect(isLineColumn({ key: 'note', renderLines })).toBe(true);
    expect(isLineColumn({ key: 'note' })).toBe(false);
    expect(isLineColumn({ key: 'actions', renderLines })).toBe(false);
  });
});
