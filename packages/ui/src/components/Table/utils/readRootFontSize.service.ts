const DEFAULT_FONT_SIZE = 16;

export const readRootFontSize = () =>
  Number(
    getComputedStyle(document.documentElement).fontSize.replace('px', ''),
  ) || DEFAULT_FONT_SIZE;
