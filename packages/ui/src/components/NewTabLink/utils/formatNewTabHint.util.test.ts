import { describe, expect, it } from 'vite-plus/test';

import { formatNewTabHint } from './formatNewTabHint.util';

describe('formatNewTabHint', () => {
  it('puts a bare hint in parentheses after a space', () => {
    expect(formatNewTabHint('opens in a new tab')).toBe(
      ' (opens in a new tab)',
    );
  });

  it('keeps one space and one pair of parentheses on a hint that brings them', () => {
    expect(formatNewTabHint(' (opens in a new tab)')).toBe(
      ' (opens in a new tab)',
    );
    expect(formatNewTabHint('(opens in a new tab)  ')).toBe(
      ' (opens in a new tab)',
    );
    expect(formatNewTabHint('   opens in a new tab')).toBe(
      ' (opens in a new tab)',
    );
  });

  it('wraps a hint whose parentheses do not enclose all of it', () => {
    expect(formatNewTabHint('(beta) opens in a new tab')).toBe(
      ' ((beta) opens in a new tab)',
    );
    expect(formatNewTabHint('opens in a new tab (beta)')).toBe(
      ' (opens in a new tab (beta))',
    );
    expect(formatNewTabHint('(beta) opens in a new tab (gamma)')).toBe(
      ' ((beta) opens in a new tab (gamma))',
    );
  });

  it('adds nothing for a hint with no text', () => {
    expect(formatNewTabHint('')).toBe('');
    expect(formatNewTabHint(' \t\n')).toBe('');
  });
});
