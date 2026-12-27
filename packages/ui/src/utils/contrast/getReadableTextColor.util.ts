import { getLuminance } from './getLuminance.util';

const BLACK = '#000000';
const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/iu;
const SHORT_LENGTH = 4;
const WHITE = '#ffffff';

const CONTRAST_OFFSET = 0.05;

export const getReadableTextColor = (background: string | undefined) => {
  if (background === undefined || !HEX_COLOR.test(background)) return;

  const digits =
    background.length === SHORT_LENGTH
      ? background.replaceAll(/[\da-f]/giu, '$&$&')
      : background;
  const readChannel = (start: number) =>
    Number.parseInt(digits.slice(start, start + 2), 16) / 255;
  const ground =
    getLuminance([readChannel(1), readChannel(3), readChannel(5)]) +
    CONTRAST_OFFSET;
  const [best] = [
    { contrast: ground / CONTRAST_OFFSET, text: BLACK },
    { contrast: (1 + CONTRAST_OFFSET) / ground, text: WHITE },
  ].toSorted((first, second) => second.contrast - first.contrast);

  return best?.text;
};
