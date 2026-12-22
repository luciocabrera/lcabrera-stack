import { describe, expect, it } from 'vite-plus/test';

import { toBackupTime } from './to-backup-time.util.ts';

describe('toBackupTime', () => {
  it('reads the time back out of a backup name', () => {
    expect(toBackupTime('2026-12-20T16-30-05-123Z')).toBe(
      Date.parse('2026-12-20T16:30:05.123Z'),
    );
  });

  it.each([
    '2026-12-20T16-30-05-123Z.partial',
    'x2026-12-20T16-30-05-123Z',
    '2026-12-20T16-30-05Z',
    '2026-12-20T16:30:05.123Z',
    '2026-02-30T16-30-05-123Z',
    '2026-13-01T16-30-05-123Z',
    '2026-12-20T24-30-05-123Z',
    'notes.txt',
    '',
  ])('is undefined for %j, which no backup is named', (name) => {
    expect(toBackupTime(name)).toBeUndefined();
  });
});
