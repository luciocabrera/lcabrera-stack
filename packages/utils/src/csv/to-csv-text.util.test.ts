import { expect, it } from 'vite-plus/test';

import { toCsvText } from './to-csv-text.util';

const formatNumber = (value: number) => value.toFixed(2).replace('.', ',');

it.each([
  { expected: 'text', value: 'text' },
  { expected: 'true', value: true },
  { expected: 'false', value: false },
  { expected: '', value: null },
  { expected: '', value: undefined },
  { expected: '1234,50', value: 1234.5 },
  { expected: '0,00', value: 0 },
])('writes $value as "$expected"', ({ expected, value }) => {
  expect(toCsvText({ formatNumber, shouldEscapeFormulas: false, value })).toBe(
    expected,
  );
});

it.each([
  { value: '=1+1' },
  { value: '+31 6' },
  { value: '-2' },
  { value: '@SUM(A1)' },
  { value: '\t=1' },
  { value: '\r=1' },
])('puts an apostrophe before $value only when asked', ({ value }) => {
  expect(toCsvText({ formatNumber, shouldEscapeFormulas: true, value })).toBe(
    `'${value}`,
  );
  expect(toCsvText({ formatNumber, shouldEscapeFormulas: false, value })).toBe(
    value,
  );
});

it.each([
  { expected: 'a=1', value: 'a=1' },
  { expected: '', value: undefined },
  { expected: '-2,00', value: -2 },
])('leaves $value alone when it escapes formulas', ({ expected, value }) => {
  expect(toCsvText({ formatNumber, shouldEscapeFormulas: true, value })).toBe(
    expected,
  );
});
