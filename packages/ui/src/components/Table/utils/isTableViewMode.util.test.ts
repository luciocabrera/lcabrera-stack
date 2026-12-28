import { describe, expect, it } from 'vite-plus/test';

import { isTableViewMode } from './isTableViewMode.util';

describe('isTableViewMode', () => {
  it.each(['adaptive', 'cards', 'table'])('accepts %s', (value) => {
    expect(isTableViewMode(value)).toBe(true);
  });

  it.each([undefined, {}, 1, 'list', 'toString', ''])('rejects %s', (value) => {
    expect(isTableViewMode(value)).toBe(false);
  });
});
