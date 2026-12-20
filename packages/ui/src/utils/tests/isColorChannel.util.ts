/**
 * Whether one part of a colour function is a plain number or percentage.
 * A part that names a channel, adds to one or carries a unit is refused.
 */

const CHANNEL = /^-?[\d.]*\d%?$/u;

export const isColorChannel = (part: string) =>
  CHANNEL.test(part) && Number.isFinite(Number(part.replace('%', '')));
