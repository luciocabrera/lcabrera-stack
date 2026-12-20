/**
 * Whether a value is a literal colour a browser parses: a hex colour, or `oklch()` or `lab()` with three plain channels and an optional alpha.
 * It is narrower than CSS on purpose. A theme value that names another token or computes a channel is refused, because jsdom applies no compiled CSS and so cannot show that a browser drops it.
 */

const HEX_COLOR = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/iu;

const COLOR_FUNCTION = /^(?:lab|oklch)\((?<channels>[^()]+)\)$/u;

const CHANNEL = /^-?[\d.]*\d%?$/u;

const isChannel = (part: string) =>
  CHANNEL.test(part) && Number.isFinite(Number(part.replace('%', '')));

const isColorFunction = (value: string) => {
  const channels = COLOR_FUNCTION.exec(value)?.groups?.['channels'];

  if (channels === undefined) return false;

  const [color = '', ...alpha] = channels.split(' / ');
  const parts = color.split(' ');

  return (
    parts.length === 3 &&
    alpha.length <= 1 &&
    [...parts, ...alpha].every((part) => isChannel(part))
  );
};

export const isCssColor = (value: string) =>
  HEX_COLOR.test(value) || isColorFunction(value);
