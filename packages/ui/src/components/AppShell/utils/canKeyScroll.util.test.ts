import { describe, expect, it } from 'vite-plus/test';

import { canKeyScroll } from './canKeyScroll.util';

const PLAIN = { altKey: false, ctrlKey: false, metaKey: false };

describe('canKeyScroll', () => {
  it.each(['ArrowDown', 'PageUp', 'Tab', ' ', 'a'])(
    'says yes to %j by itself',
    (key) => {
      expect(canKeyScroll({ ...PLAIN, key })).toBe(true);
    },
  );

  it.each(['Alt', 'AltGraph', 'Control', 'Meta', 'Shift'])(
    'says no to %s alone',
    (key) => {
      expect(canKeyScroll({ ...PLAIN, key })).toBe(false);
    },
  );

  it.each(['altKey', 'ctrlKey', 'metaKey'])(
    'with %s held, says yes only to the keys that still scroll',
    (modifier) => {
      const held = { ...PLAIN, [modifier]: true };

      expect(
        ['ArrowDown', 'ArrowUp', 'End', 'Home'].map((key) =>
          canKeyScroll({ ...held, key }),
        ),
      ).toEqual([true, true, true, true]);
      expect(
        ['ArrowLeft', 'ArrowRight', 'Alt', 'c'].map((key) =>
          canKeyScroll({ ...held, key }),
        ),
      ).toEqual([false, false, false, false]);
    },
  );
});
