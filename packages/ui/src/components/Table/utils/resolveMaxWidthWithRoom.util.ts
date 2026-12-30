type ResolveMaxWidthWithRoomArgs = {
  readonly band: { readonly maxWidth: number; readonly minWidth: number };
  readonly minWidth: number;
};

/** The band's maximum, moved up for a column that starts above the band's minimum, so it keeps the room to grow that the band gives. */
export const resolveMaxWidthWithRoom = ({
  band,
  minWidth,
}: ResolveMaxWidthWithRoomArgs) =>
  band.maxWidth + Math.max(0, minWidth - band.minWidth);
