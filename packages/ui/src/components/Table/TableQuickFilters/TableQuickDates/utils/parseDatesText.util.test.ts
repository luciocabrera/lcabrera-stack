import { describe, expect, it } from 'vite-plus/test';

import { parseDatesText } from './parseDatesText.util';

describe('parseDatesText', () => {
  it.each([
    { from: '2026-05-01', text: '2026-05-01/2026-06-30', to: '2026-06-30' },
    { from: '2026-05-01', text: '2026-05-01/', to: '' },
    { from: '', text: '/2026-06-30', to: '2026-06-30' },
    { from: '', text: '', to: '' },
    { from: '', text: '2026-05-01', to: '' },
    { from: '', text: '2026-05-01/2026-06-30/x', to: '' },
    { from: '', text: 'x/2026-05-01/2026-06-30', to: '' },
  ])('reads "$from" and "$to" from "$text"', ({ from, text, to }) => {
    expect(parseDatesText(text)).toStrictEqual({ from, to });
  });
});
