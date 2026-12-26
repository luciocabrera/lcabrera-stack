// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { getEarlyText } from './getEarlyText.util';

const toControl = (tag: 'input' | 'textarea') => document.createElement(tag);

describe('getEarlyText', () => {
  it.each(['input', 'textarea'] as const)(
    'returns the text an %s holds once it differs',
    (tag) => {
      const control = toControl(tag);
      control.value = 'typed';

      expect(getEarlyText({ control, servedText: '' })).toBe('typed');
      expect(getEarlyText({ control, servedText: 'typed' })).toBeUndefined();
    },
  );

  it('returns an empty text for a served one the reader cleared', () => {
    expect(
      getEarlyText({ control: toControl('input'), servedText: 'Ada' }),
    ).toBe('');
  });

  it('ignores what the browser normalizes by itself', () => {
    const control = toControl('textarea');
    control.value = 'One\r\nTwo';

    expect(getEarlyText({ control, servedText: 'One\r\nTwo' })).toBeUndefined();
  });

  it('reads nothing from an element that holds no text', () => {
    expect(
      getEarlyText({
        control: document.createElement('button'),
        servedText: 'Ada',
      }),
    ).toBeUndefined();
  });
});
