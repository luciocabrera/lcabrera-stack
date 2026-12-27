import { describe, expect, it } from 'vite-plus/test';

import { parseAuditCursor, toAuditCursor } from './audit-cursor.util.ts';

const AT = '2031-01-01T00:00:00.000001Z';
const ID = '0198c0de-0000-7000-8000-000000000001';

const encode = (text: string) => Buffer.from(text).toString('base64url');

describe('the change-log cursor', () => {
  it('reads back what it wrote, to the microsecond', () => {
    const cursor = { at: AT, id: ID, transactionId: '42' };

    expect(parseAuditCursor(toAuditCursor(cursor))).toEqual(cursor);
    expect(toAuditCursor(cursor)).toMatch(/^[\w-]+$/);
  });

  it.each([
    { cursor: '', name: 'an empty cursor' },
    { cursor: 'nonsense', name: 'no JSON' },
    { cursor: encode('{}'), name: 'another shape' },
    { cursor: encode(JSON.stringify(['now', '7', ID])), name: 'no time' },
    { cursor: encode(JSON.stringify([AT, '7a', ID])), name: 'no transaction' },
    { cursor: encode(JSON.stringify([AT, 'a7', ID])), name: 'no number' },
    { cursor: encode(JSON.stringify([AT, '7', 'x'])), name: 'no id' },
  ])('refuses $name', ({ cursor }) => {
    expect(() => parseAuditCursor(cursor)).toThrow(
      new RangeError('before must be a nextCursor from readAuditLog.'),
    );
  });
});
