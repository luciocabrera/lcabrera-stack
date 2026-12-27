import { describe, expect, it } from 'vite-plus/test';

import { parseLoggedJson } from './parse-logged-json.util.ts';

describe('parseLoggedJson', () => {
  it.each([
    { expected: 12.5, text: '12.50' },
    { expected: 123_456_789_012_345, text: '123456789012345' },
    { expected: '1234567890123456', text: '1234567890123456' },
    { expected: '-12345678901234.56', text: '-12345678901234.56' },
    { expected: '1234567890123456', text: '"1234567890123456"' },
    { expected: -1_234_567_890_123.45, text: '-1234567890123.45' },
    { expected: null, text: 'null' },
    {
      expected: { a: [1, '9007199254740993'] },
      text: '{"a":[1,9007199254740993]}',
    },
  ])('reads $text', ({ expected, text }) => {
    expect(parseLoggedJson(text)).toEqual(expected);
  });
});
