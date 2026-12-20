type ResolveActiveScrollTopArgs = {
  readonly activeIndex: number;
  readonly containerHeight: number;
  readonly itemHeight: number;
  readonly scrollTop: number;
};

export const resolveActiveScrollTop = ({
  activeIndex,
  containerHeight,
  itemHeight,
  scrollTop,
}: ResolveActiveScrollTopArgs) => {
  const itemTop = activeIndex * itemHeight;
  const lowestScrollTop = itemTop + itemHeight - containerHeight;

  return Math.min(itemTop, Math.max(scrollTop, lowestScrollTop));
};
