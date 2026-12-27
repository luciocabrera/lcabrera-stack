import { describe, expect, it } from 'vite-plus/test';

import { toAuditSaveCursor } from './audit-cursor.util.ts';
import { isAuditSavesCursor } from './is-audit-saves-cursor.util.ts';

describe('isAuditSavesCursor', () => {
  it('accepts a cursor', () => {
    const text = toAuditSaveCursor({
      at: '2031-01-01T00:00:00.000001Z',
      transactionId: '7',
    });

    expect(isAuditSavesCursor({ text })).toBe(true);
  });

  it.each([undefined, null, '', 'nonsense'])('refuses %s', (text) => {
    expect(isAuditSavesCursor({ text })).toBe(false);
  });
});
