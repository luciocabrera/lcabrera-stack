type CountFittingChipsArgs = {
  readonly available: number;
  readonly gap: number;
  readonly leastWidth: number;
  readonly moreWidth: number;
  readonly widths: readonly number[];
};

export const countFittingChips = ({
  available,
  gap,
  leastWidth,
  moreWidth,
  widths,
}: CountFittingChipsArgs) => {
  const ends = widths.map((_, index) =>
    widths.slice(0, index + 1).reduce((end, width) => end + width + gap, 0),
  );

  if (ends.every((end) => end <= available)) return widths.length;

  const room = available - moreWidth;
  const leastCount = room < leastWidth ? 0 : 1;

  return Math.max(leastCount, ends.filter((end) => end <= room).length);
};
