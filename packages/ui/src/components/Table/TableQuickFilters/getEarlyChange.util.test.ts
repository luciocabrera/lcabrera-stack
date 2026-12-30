import { describe, expect, it } from 'vite-plus/test';

import { getEarlyChange } from './getEarlyChange.util';

describe('getEarlyChange', () => {
  it('is what was entered, unless that is shown already', () => {
    expect(getEarlyChange({ early: 'bird', shown: '' })).toBe('bird');
    expect(getEarlyChange({ early: '', shown: 'bird' })).toBe('');
    expect(getEarlyChange({ early: 'bird', shown: 'bird' })).toBeUndefined();
    expect(getEarlyChange({ early: undefined, shown: '' })).toBeUndefined();
  });
});
