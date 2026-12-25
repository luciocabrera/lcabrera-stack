import { describe, expect, it } from 'vite-plus/test';

import { toAgendaClock } from './toAgendaClock.util';

describe('toAgendaClock', () => {
  it.each([
    { expected: '00:00', minutes: 0 },
    { expected: '09:05', minutes: 545 },
    { expected: '23:45', minutes: 1425 },
  ])('writes $minutes minutes as $expected', ({ expected, minutes }) => {
    expect(toAgendaClock(minutes)).toBe(expected);
  });
});
