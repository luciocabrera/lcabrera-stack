type FromSlideArgs = {
  readonly extent: number;
  /** From 0 to 100. */
  readonly slide: number;
};

type ToSlideArgs = {
  /** The part's centre on one axis, as a fraction of the image. */
  readonly center: number;
  /** The part's length on that axis, as a fraction of the image. */
  readonly extent: number;
};

/** A part this long or longer has no room, whatever the rounding. */
const NO_ROOM = 0.999999;

/** The centre for a slider that says how far along its room the image has moved: 100 is as far right, or down, as it goes. */
export const fromSlide = ({ extent, slide }: FromSlideArgs) =>
  1 - extent / 2 - (slide / 100) * (1 - extent);

/** 50 when the image has no room to move. */
export const toSlide = ({ center, extent }: ToSlideArgs) =>
  extent > NO_ROOM
    ? 50
    : Math.round(((1 - extent / 2 - center) / (1 - extent)) * 100);
