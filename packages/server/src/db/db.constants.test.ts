import { types } from 'pg';
import { describe, expect, it } from 'vite-plus/test';

import { DAY_TEXT_TYPES } from './db.constants.ts';

const { DATE, INT4, TIMESTAMPTZ } = types.builtins;

describe('DAY_TEXT_TYPES', () => {
  it('keeps a date as the day Postgres wrote', () => {
    expect(DAY_TEXT_TYPES.getTypeParser(DATE)('2026-03-05')).toBe('2026-03-05');
    expect(DAY_TEXT_TYPES.getTypeParser(DATE, 'text')('2026-03-05')).toBe(
      '2026-03-05',
    );
  });

  it.each([
    { format: 'text', oid: INT4 },
    { format: 'text', oid: TIMESTAMPTZ },
    { format: 'binary', oid: DATE },
    { format: 'binary', oid: INT4 },
  ] as const)(
    "leaves the driver's parser on type $oid in $format",
    ({ format, oid }) => {
      expect(DAY_TEXT_TYPES.getTypeParser(oid, format)).toBe(
        types.getTypeParser(oid, format as 'text'),
      );
    },
  );
});
