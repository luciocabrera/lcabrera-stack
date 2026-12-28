import { describe, expect, it } from 'vite-plus/test';

import { mergeSavedValues } from './mergeSavedValues.util';

describe('mergeSavedValues', () => {
  it('takes the saved values and keeps what was edited since they were sent', () => {
    expect(
      mergeSavedValues({
        accessors: ['code', 'name', 'tags'],
        current: { code: 'abc', name: 'Joan', tags: ['a'] },
        saved: { code: 'ABC', name: 'Grace', tags: ['A'] },
        sent: { code: 'abc', name: 'Grace', tags: ['a'] },
      }),
    ).toStrictEqual({ code: 'ABC', name: 'Joan', tags: ['A'] });
  });
});
