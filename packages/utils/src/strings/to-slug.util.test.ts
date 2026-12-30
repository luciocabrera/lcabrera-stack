import { expect, it } from 'vite-plus/test';

import { toSlug } from './to-slug.util';

it.each([
  { expected: 'creme-brulee-co', text: '  Crème Brûlée & Co.  ' },
  { expected: 'peluqueria', text: 'Peluquería' },
  { expected: 'peluqueria', text: 'Peluquería'.normalize('NFD') },
  { expected: 'el-nino-2026', text: 'El  Niño -- 2026!' },
  { expected: 'already-a-slug', text: 'already-a-slug' },
  { expected: 'finca-2', text: 'ﬁnca ²' },
  { expected: 'istanbul', text: 'İstanbul' },
])('turns "$text" into $expected', ({ expected, text }) => {
  expect(toSlug({ fallback: 'item', text })).toBe(expected);
});

it.each([{ text: '' }, { text: ' -- ' }, { text: '🎉' }, { text: '日本' }])(
  'answers the fallback for "$text"',
  ({ text }) => {
    expect(toSlug({ fallback: 'item', text })).toBe('item');
  },
);
