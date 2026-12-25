import { describe, expect, it } from 'vite-plus/test';

import { toUserId } from './to-user-id.util.ts';

describe('toUserId', () => {
  it('answers a uuid in lower case', () => {
    expect(toUserId('0198C0DE-0000-7000-8000-00000000000A')).toBe(
      '0198c0de-0000-7000-8000-00000000000a',
    );
  });

  it.each(['', 'user-1', '0198c0de-0000-7000-8000-00000000000a; --'])(
    'throws a RangeError for %j',
    (userId) => {
      expect(() => toUserId(userId)).toThrow(
        new RangeError('userId must be a uuid.'),
      );
    },
  );
});
