// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { focusGridSettings } from './focusGridSettings.service';

const SETTINGS = '<button data-table-settings></button>';

const mount = (html: string) => {
  document.body.innerHTML = html;

  return document.body;
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('focusGridSettings', () => {
  it.each(['grid', 'treegrid'])(
    'focuses the settings button above a %s',
    (role) => {
      const wrapper = mount(`${SETTINGS}<table role="${role}"></table>`);

      expect(focusGridSettings(wrapper)).toBe(true);
      expect(globalThis.document.activeElement).toBe(
        wrapper.querySelector('button'),
      );
    },
  );

  it.each([
    { html: `${SETTINGS}<table></table>`, kind: 'a plain table' },
    {
      html: `<search><input></search>${SETTINGS}<table role="grid"></table>`,
      kind: 'a grid with a search box',
    },
    {
      html: '<table role="grid"></table>',
      kind: 'a grid without settings',
    },
  ])('leaves the focus alone in $kind', ({ html }) => {
    expect(focusGridSettings(mount(html))).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('answers no when the button cannot take the focus', () => {
    const wrapper = mount(
      '<button data-table-settings disabled></button><table role="grid"></table>',
    );

    expect(focusGridSettings(wrapper)).toBe(false);
  });

  it('answers no once the table is gone', () => {
    expect(focusGridSettings(mount('').querySelector('main'))).toBe(false);
  });
});
