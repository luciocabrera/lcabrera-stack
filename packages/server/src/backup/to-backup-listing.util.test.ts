import { describe, expect, it } from 'vite-plus/test';

import { toBackupListing } from './to-backup-listing.util.ts';

describe('toBackupListing', () => {
  it('lists the names', () => {
    expect(toBackupListing({ directory: '/b', names: ['a', 'b'] })).toEqual([
      'a',
      'b',
    ]);
  });

  it('says where there are none', () => {
    expect(toBackupListing({ directory: '/b', names: [] })).toEqual([
      'There are no backups in /b.',
    ]);
  });
});
