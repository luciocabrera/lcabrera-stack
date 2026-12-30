// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { readChipWidth } from './readChipWidth.util';

describe('readChipWidth', () => {
  it('adds the part of the text that is cut', () => {
    const chip = document.createElement('span');
    Object.defineProperty(chip, 'offsetWidth', { value: 90 });
    expect(readChipWidth(chip)).toBe(90);

    const text = document.createElement('span');
    Object.defineProperties(text, {
      clientWidth: { value: 60 },
      scrollWidth: { value: 130 },
    });
    chip.append(text);
    expect(readChipWidth(chip)).toBe(160);
  });
});
