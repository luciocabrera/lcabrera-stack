// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { listUnmarkedTexts } from './listUnmarkedTexts.util';

describe('listUnmarkedTexts', () => {
  it('lists the texts and names that carry no mark, and skips numbers', () => {
    const root = document.createElement('div');
    root.innerHTML =
      '<p title="Plain name">Plain</p><p aria-label="«Close»">«Accept»</p><p>42</p>';

    expect(listUnmarkedTexts(root)).toStrictEqual(['Plain', 'Plain name']);
  });
});
