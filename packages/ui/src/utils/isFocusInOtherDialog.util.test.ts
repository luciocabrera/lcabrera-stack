// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { isFocusInOtherDialog } from './isFocusInOtherDialog.util';

const renderPage = (html: string) => {
  document.body.innerHTML = html;
  document.querySelector<HTMLElement>('#focused')?.focus();

  return document.querySelector('#layer');
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('isFocusInOtherDialog', () => {
  it.each([
    {
      expected: true,
      html: "<div id='layer'></div><dialog open><button id='focused'></button></dialog>",
      name: 'is true for a dialog beside the element',
    },
    {
      expected: true,
      html: "<div id='layer'><dialog open><button id='focused'></button></dialog></div>",
      name: 'is true for a dialog inside the element',
    },
    {
      expected: false,
      html: "<dialog open><div id='layer'></div><button id='focused'></button></dialog>",
      name: 'is false for the dialog that holds the element',
    },
    {
      expected: false,
      html: "<div id='layer'></div><button id='focused'></button><dialog open></dialog>",
      name: 'is false with the focus outside an open dialog',
    },
    {
      expected: false,
      html: "<div id='layer'></div><dialog><button id='focused'></button></dialog>",
      name: 'is false for a dialog that is closed',
    },
  ])('$name', ({ expected, html }) => {
    expect(isFocusInOtherDialog(renderPage(html))).toBe(expected);
  });
});
