import { describe, expect, it } from 'vite-plus/test';

import { hasTableChrome } from './hasTableChrome.util';

const NONE = {
  columnMenu: false,
  details: false,
  resize: false,
  settings: false,
  sortSign: false,
  toolbar: false,
};

describe('hasTableChrome', () => {
  it('is false when every feature is off', () => {
    expect(hasTableChrome(NONE)).toBe(false);
  });

  it('is false when only the sort sign is on, which needs no provider', () => {
    expect(hasTableChrome({ ...NONE, sortSign: true })).toBe(false);
  });

  it('is false when only the details tab is on, which needs the settings', () => {
    expect(hasTableChrome({ ...NONE, details: true })).toBe(false);
  });

  it.each(['columnMenu', 'resize', 'settings', 'toolbar'])(
    'is true when only %s is on',
    (feature) => {
      expect(hasTableChrome({ ...NONE, [feature]: true })).toBe(true);
    },
  );

  it('counts a feature it does not know', () => {
    const features = { ...NONE, export: true };

    expect(hasTableChrome(features)).toBe(true);
  });
});
