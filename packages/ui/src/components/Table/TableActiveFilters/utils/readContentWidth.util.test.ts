// @vitest-environment jsdom

import { expect, it } from 'vite-plus/test';

import { readContentWidth } from './readContentWidth.util';

it('leaves out the padding of both sides', () => {
  const element = document.createElement('div');
  element.style.paddingLeft = '16px';
  element.style.paddingRight = '4px';
  Object.defineProperty(element, 'clientWidth', { value: 300 });
  document.body.append(element);

  expect(readContentWidth(element)).toBe(280);
});
