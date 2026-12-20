import { describe, expect, it } from 'vite-plus/test';

import { getOptionId } from './getOptionId.util';

describe('getOptionId', () => {
  it('derives the id from the list and the position', () => {
    expect(getOptionId({ index: 3, listboxId: 'list' })).toBe('list-option-3');
  });
});
