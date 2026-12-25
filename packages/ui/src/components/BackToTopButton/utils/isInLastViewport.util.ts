type IsInLastViewportArgs = {
  readonly documentHeight: number;
  readonly scrollTop: number;
  readonly viewportHeight: number;
};

export const isInLastViewport = ({
  documentHeight,
  scrollTop,
  viewportHeight,
}: IsInLastViewportArgs) => {
  const scrollable = documentHeight - viewportHeight;

  return (
    scrollable >= viewportHeight / 2 &&
    scrollTop > Math.min(viewportHeight, scrollable / 2) &&
    scrollable - scrollTop < viewportHeight
  );
};
