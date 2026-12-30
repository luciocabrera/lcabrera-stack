// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { readControlValue } from './readControlValue.util';

const createControl = (html: string) => {
  const box = document.createElement('div');
  box.innerHTML = html;

  return box.firstElementChild as HTMLElement;
};

describe('readControlValue', () => {
  it.each([
    { html: '<input value="lamp">', value: 'lamp' },
    {
      html: '<select><option value="sold">Sold</option></select>',
      value: 'sold',
    },
    { html: '<div><input value="lamp"></div>', value: undefined },
  ])('reads $value from $html', ({ html, value }) => {
    expect(readControlValue(createControl(html))).toBe(value);
  });
});
