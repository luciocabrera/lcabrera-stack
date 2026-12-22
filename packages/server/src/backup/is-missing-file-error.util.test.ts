import { describe, expect, it } from 'vite-plus/test';

import { isMissingFileError } from './is-missing-file-error.util.ts';

describe('isMissingFileError', () => {
  it('knows the error of a missing file', () => {
    const missing = Object.assign(new Error('gone'), { code: 'ENOENT' });

    expect(isMissingFileError(missing)).toBe(true);
  });

  it.each([
    Object.assign(new Error('denied'), { code: 'EACCES' }),
    new Error('ENOENT'),
    { code: 'ENOENT' },
    'ENOENT',
    undefined,
  ])('is false for %j', (error) => {
    expect(isMissingFileError(error)).toBe(false);
  });
});
