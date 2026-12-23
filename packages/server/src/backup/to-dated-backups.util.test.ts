import { describe, expect, it } from 'vite-plus/test';

import { toDatedBackups } from './to-dated-backups.util.ts';

describe('toDatedBackups', () => {
  it('keeps the backup names, oldest first, with their times', () => {
    expect(
      toDatedBackups([
        '2026-12-20T16-30-05-123Z',
        'README.md',
        '2026-12-19T16-30-05-123Z.partial',
        '2026-12-18T16-30-05-123Z',
      ]),
    ).toEqual([
      {
        name: '2026-12-18T16-30-05-123Z',
        time: Date.parse('2026-12-18T16:30:05.123Z'),
      },
      {
        name: '2026-12-20T16-30-05-123Z',
        time: Date.parse('2026-12-20T16:30:05.123Z'),
      },
    ]);
  });

  it('has nothing for no names', () => {
    expect(toDatedBackups([])).toEqual([]);
  });
});
