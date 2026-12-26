import { describe, expect, it } from 'vite-plus/test';

import { toPlainSpaces } from './toPlainSpaces.util';

const THIN_SPACE = '\u{2009}';

describe('toPlainSpaces', () => {
  it.each([
    { engine: 'Node', text: `9:00${THIN_SPACE}–${THIN_SPACE}10:00 AM` },
    { engine: 'Chromium', text: '9:00 – 10:00 AM' },
  ])('gives the range $engine writes one spelling', ({ text }) => {
    expect(toPlainSpaces(text)).toBe('9:00 – 10:00 AM');
  });
});
