// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { focusSearchOrTable } from './focusSearchOrTable.service';

const focused = () => globalThis.document.activeElement;

const mount = (html: string) => {
  document.body.innerHTML = html;

  return { current: document.body };
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('focusSearchOrTable', () => {
  it('prefers the search box and leaves the table alone', () => {
    focusSearchOrTable(mount('<search><input></search><table></table>'));

    expect(focused()?.tagName).toBe('INPUT');
    expect(document.querySelectorAll('table[tabindex]')).toHaveLength(0);
  });

  it('makes a table without a search box focusable by script only', () => {
    focusSearchOrTable(mount('<table></table>'));

    expect(focused()?.tagName).toBe('TABLE');
    expect(focused()?.getAttribute('tabindex')).toBe('-1');
  });

  it('keeps the tab stop a table already is', () => {
    focusSearchOrTable(mount('<table tabindex="0"></table>'));

    expect(focused()?.getAttribute('tabindex')).toBe('0');
  });

  it('does nothing once the table is gone', () => {
    focusSearchOrTable({ current: null });

    expect(focused()).toBe(document.body);
  });
});
