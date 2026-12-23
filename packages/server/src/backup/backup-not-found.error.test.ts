import { describe, expect, it } from 'vite-plus/test';

import { BackupNotFoundError } from './backup-not-found.error.ts';

describe('BackupNotFoundError', () => {
  it('names the missing backup and keeps the ones there are', () => {
    const error = new BackupNotFoundError({ available: ['a', 'b'], name: 'c' });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('BackupNotFoundError');
    expect(error.available).toEqual(['a', 'b']);
    expect(error.message).toBe('There is no backup named "c".');
  });
});
