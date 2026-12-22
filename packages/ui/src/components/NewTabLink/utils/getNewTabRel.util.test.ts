import { describe, expect, it } from 'vite-plus/test';

import { getNewTabRel } from './getNewTabRel.util';

describe('getNewTabRel', () => {
  it('keeps the new tab from the opener and the referrer', () => {
    expect(getNewTabRel(undefined)).toBe('noopener noreferrer');
    expect(getNewTabRel('')).toBe('noopener noreferrer');
  });

  it('adds the extra values after the defaults, each once', () => {
    expect(getNewTabRel('  external   noreferrer me ')).toBe(
      'noopener noreferrer external me',
    );
  });
});
