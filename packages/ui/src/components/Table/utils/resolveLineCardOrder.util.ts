const PLACES_PER_LINE = 10;

export const resolveLineCardOrder = (index: number) =>
  (index + 1) * PLACES_PER_LINE;
