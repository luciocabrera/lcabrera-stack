import { describe, expect, it } from 'vite-plus/test';

import { isColorChannel } from './isColorChannel.util';

describe('isColorChannel', () => {
  it.each(['0', '266', '48%', '0.05', '-.812642', '-54.75'])(
    'accepts %s',
    (part) => {
      expect(isColorChannel(part)).toBe(true);
    },
  );

  it.each(['', '%', '-', '48.%', '0.0.5', 'x0.05', '266deg', 'l+0.10', '4 8'])(
    'refuses %s',
    (part) => {
      expect(isColorChannel(part)).toBe(false);
    },
  );
});
