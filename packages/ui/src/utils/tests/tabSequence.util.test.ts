// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { tabSequence } from './tabSequence.util';

describe('tabSequence', () => {
  it('lists what Tab visits in document order, and leaves out the rest', () => {
    const root = document.createElement('div');
    root.innerHTML =
      '<p>text</p><button id="a"></button><button disabled></button><div id="b" tabindex="0"></div><a></a><a href="/" id="c"></a><input tabindex="-1">';

    expect(tabSequence(root).map(({ id }) => id)).toStrictEqual([
      'a',
      'b',
      'c',
    ]);
  });
});
