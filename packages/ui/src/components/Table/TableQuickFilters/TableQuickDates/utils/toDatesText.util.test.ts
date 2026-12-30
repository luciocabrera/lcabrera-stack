import { describe, expect, it } from 'vite-plus/test';

import { toDatesText } from './toDatesText.util';

describe('toDatesText', () => {
  it.each([
    { from: '2026-05-01', text: '2026-05-01/2026-06-30', to: '2026-06-30' },
    { from: '2026-05-01', text: '2026-05-01/', to: '' },
    { from: '', text: '/2026-06-30', to: '2026-06-30' },
    { from: '', text: '', to: '' },
  ])('writes "$text"', ({ from, text, to }) => {
    expect(toDatesText({ from, to })).toBe(text);
  });
});
