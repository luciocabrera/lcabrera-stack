import { describe, expect, it } from 'vite-plus/test';

import { toColorInputValue } from './toColorInputValue.util';

describe('toColorInputValue', () => {
  it('keeps a full hexadecimal colour, in small letters', () => {
    expect(toColorInputValue('#2F855A')).toBe('#2f855a');
  });

  it.each(['', '#fff', 'tomato', '#2f855a00', 'x#2f855a'])(
    'starts from grey for "%s", which a colour input cannot hold',
    (value) => {
      expect(toColorInputValue(value)).toBe('#808080');
    },
  );
});
