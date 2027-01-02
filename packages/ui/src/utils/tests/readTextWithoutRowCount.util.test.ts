// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { readTextWithoutRowCount } from './readTextWithoutRowCount.util';

describe('readTextWithoutRowCount', () => {
  it('leaves out every number of rows and keeps the element as it is', () => {
    const row = document.createElement('div');
    row.innerHTML =
      '<b>Paris</b><i data-testid="table-group-row-count">(2)</i> <b>Lyon</b><i data-testid="table-group-row-count">(3)</i>';

    expect(readTextWithoutRowCount(row)).toBe('Paris Lyon');
    expect(row.textContent).toBe('Paris(2) Lyon(3)');
  });

  it('reads nothing from a missing element', () => {
    expect(readTextWithoutRowCount(undefined)).toBeUndefined();
  });
});
