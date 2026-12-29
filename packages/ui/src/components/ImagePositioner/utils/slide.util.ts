type FromSlideArgs = {
  readonly extent: number;
  readonly slide: number;
};

type ToSlideArgs = {
  readonly center: number;
  readonly extent: number;
};

const NO_ROOM = 0.999999;

export const fromSlide = ({ extent, slide }: FromSlideArgs) =>
  1 - extent / 2 - (slide / 100) * (1 - extent);

export const toSlide = ({ center, extent }: ToSlideArgs) =>
  extent > NO_ROOM
    ? 50
    : Math.round(((1 - extent / 2 - center) / (1 - extent)) * 100);
