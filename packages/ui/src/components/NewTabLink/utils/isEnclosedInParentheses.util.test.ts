import { describe, expect, it } from 'vite-plus/test';

import { isEnclosedInParentheses } from './isEnclosedInParentheses.util';

describe('isEnclosedInParentheses', () => {
  it.each([
    '(opens in a new tab)',
    '(opens (beta) in a new tab)',
    '(opens 😀 in a new tab)',
    '()',
  ])('is true when one pair encloses %j', (text) => {
    expect(isEnclosedInParentheses(text)).toBe(true);
  });

  it.each([
    'opens in a new tab',
    '(beta) opens in a new tab',
    'opens in a new tab (beta)',
    '(beta) opens in a new tab (gamma)',
    '((opens in a new tab)',
    '(opens in a new tab))',
    '(',
    ')',
    'x',
    '',
  ])('is false for %j', (text) => {
    expect(isEnclosedInParentheses(text)).toBe(false);
  });
});
