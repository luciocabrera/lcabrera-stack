import { expect, it } from 'vite-plus/test';

import { isMissingCellValue } from './isMissingCellValue.util';

it.each([
  { expected: true, value: JSON.parse('null') as unknown },
  { expected: true, value: undefined },
  { expected: false, value: '' },
  { expected: false, value: 0 },
  { expected: false, value: false },
  { expected: false, value: Number.NaN },
])('says $expected for $value', ({ expected, value }) => {
  expect(isMissingCellValue(value)).toBe(expected);
});
