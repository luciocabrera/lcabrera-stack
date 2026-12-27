import { describe, expect, it } from 'vite-plus/test';

import { hexToLinearSrgb } from '#ui/utils/tests/hexToLinearSrgb.util';

import { getReadableTextColor } from './getReadableTextColor.util';

const CHANNELS = ['00', '33', '66', '77', '99', 'cc', 'ff'];

const getRelativeLuminance = (color: string) => {
  const [red, green, blue] = hexToLinearSrgb(color).rgb;

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const getContrast = (colors: readonly [string, string]) => {
  const [darker = 0, lighter = 0] = colors
    .map((color) => getRelativeLuminance(color))
    .toSorted((a, b) => a - b);

  return (lighter + 0.05) / (darker + 0.05);
};

describe('getReadableTextColor', () => {
  it.each([
    { background: '#ffffff', expected: '#000000' },
    { background: '#fffde7', expected: '#000000' },
    { background: '#ff0000', expected: '#000000' },
    { background: '#757575', expected: '#ffffff' },
    { background: '#767676', expected: '#000000' },
    { background: '#0000FF', expected: '#ffffff' },
    { background: '#1a1a1a', expected: '#ffffff' },
    { background: '#fd0', expected: '#000000' },
    { background: '#00a', expected: '#ffffff' },
  ])('writes on $background in $expected', ({ background, expected }) => {
    expect(getReadableTextColor(background)).toBe(expected);
  });

  it('reaches a contrast of 4.5 on every colour of a grid', () => {
    const tooLow = CHANNELS.flatMap((red) =>
      CHANNELS.flatMap((green) =>
        CHANNELS.map((blue) => `#${red}${green}${blue}`),
      ),
    ).filter(
      (background) =>
        getContrast([
          background,
          getReadableTextColor(background) ?? background,
        ]) < 4.5,
    );

    expect(tooLow).toEqual([]);
  });

  it.each([undefined, '', 'tomato', '#12', '#12345', '#11223344', 'x#112233'])(
    'gives nothing for %s, which it cannot measure',
    (background) => {
      expect(getReadableTextColor(background)).toBeUndefined();
    },
  );
});
