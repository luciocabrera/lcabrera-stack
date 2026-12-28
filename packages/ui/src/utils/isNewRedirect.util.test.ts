import { NavigationType } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { isNewRedirect } from './isNewRedirect.util';

const state = { _isRedirect: true };

const REDIRECTED: Parameters<typeof isNewRedirect>[0] = {
  historyAction: NavigationType.Push,
  location: { state },
  startLocation: { state: null },
};

describe('isNewRedirect', () => {
  it.each([NavigationType.Push, NavigationType.Replace])(
    'is true after a redirect by %s',
    (historyAction) => {
      expect(isNewRedirect({ ...REDIRECTED, historyAction })).toBe(true);
    },
  );

  it('is true after a redirect from a page that was itself redirected to', () => {
    expect(
      isNewRedirect({ ...REDIRECTED, startLocation: { state: { ...state } } }),
    ).toBe(true);
  });

  it.each([
    {
      change: { historyAction: NavigationType.Pop },
      name: 'Back to a page once redirected to',
    },
    {
      change: { startLocation: { state } },
      name: 'a link that passes the state on',
    },
    { change: { location: { state: undefined } }, name: 'a link' },
    { change: { location: { state: {} } }, name: 'a link with a state' },
  ])('is false after $name', ({ change }) => {
    expect(isNewRedirect({ ...REDIRECTED, ...change })).toBe(false);
  });
});
