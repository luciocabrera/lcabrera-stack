const FULL_HEX = /^#[\da-f]{6}$/iu;
const FALLBACK = '#808080';

export const toColorInputValue = (value: string) =>
  FULL_HEX.test(value) ? value.toLowerCase() : FALLBACK;
