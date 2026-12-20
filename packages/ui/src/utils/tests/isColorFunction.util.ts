/**
 * Whether a value is an `oklch()` or `lab()` colour with three plain channels and an optional alpha.
 * It is narrower than CSS on purpose: a relative colour is refused.
 */

import { isColorChannel } from './isColorChannel.util';

const COLOR_FUNCTION = /^(?:lab|oklch)\((?<channels>[^()]+)\)$/u;

export const isColorFunction = (value: string) => {
  const channels = COLOR_FUNCTION.exec(value)?.groups?.['channels'];

  if (channels === undefined) return false;

  const [color = '', ...alpha] = channels.split(' / ');
  const parts = color.split(' ');

  return (
    parts.length === 3 &&
    alpha.length <= 1 &&
    [...parts, ...alpha].every((part) => isColorChannel(part))
  );
};
