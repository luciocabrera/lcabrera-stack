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
  const threshold = Math.min(
    viewportHeight,
    Math.max(scrollable / 2, viewportHeight / 4),
  );

  return scrollTop > threshold && scrollable - scrollTop < viewportHeight;
};
