import { describe, expect, it } from 'vite-plus/test';

import { withNewTabHint } from './withNewTabHint.util';

const HINT = 'opens in a new tab';

describe('withNewTabHint', () => {
  it('appends the hint to the label of a link that opens a new tab', () => {
    expect(
      withNewTabHint({ ariaLabel: 'Chat', hint: HINT, opensInNewTab: true }),
    ).toBe('Chat (opens in a new tab)');
  });

  it('does not double a hint that brings its own space and parentheses', () => {
    expect(
      withNewTabHint({
        ariaLabel: 'Chat',
        hint: ' (opens in a new tab)',
        opensInNewTab: true,
      }),
    ).toBe('Chat (opens in a new tab)');
  });

  it('keeps the label of a link that stays in this tab', () => {
    expect(
      withNewTabHint({ ariaLabel: 'Chat', hint: HINT, opensInNewTab: false }),
    ).toBe('Chat');
  });

  it('adds no label when the link has none', () => {
    expect(
      withNewTabHint({ ariaLabel: undefined, hint: HINT, opensInNewTab: true }),
    ).toBeUndefined();
    expect(
      withNewTabHint({
        ariaLabel: undefined,
        hint: HINT,
        opensInNewTab: false,
      }),
    ).toBeUndefined();
  });
});
