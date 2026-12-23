import { describe, expect, it } from 'vite-plus/test';

import { toBackupName } from './to-backup-name.util.ts';

describe('toBackupName', () => {
  it('names a backup by its UTC time, with no colon or dot', () => {
    expect(toBackupName(new Date('2026-12-20T16:30:05.123Z'))).toBe(
      '2026-12-20T16-30-05-123Z',
    );
  });

  it('writes the time in UTC whatever offset the date was given in', () => {
    expect(toBackupName(new Date('2026-12-20T18:30:05.000+02:00'))).toBe(
      '2026-12-20T16-30-05-000Z',
    );
  });

  it('sorts the way time runs', () => {
    const names = [
      new Date('2027-01-01T00:00:00.000Z'),
      new Date('2026-12-31T23:59:59.999Z'),
    ].map((date) => toBackupName(date));

    expect(names.toSorted((left, right) => left.localeCompare(right))).toEqual(
      names.toReversed(),
    );
  });

  it('refuses an invalid date', () => {
    expect(() => toBackupName(new Date(Number.NaN))).toThrow(RangeError);
  });
});
