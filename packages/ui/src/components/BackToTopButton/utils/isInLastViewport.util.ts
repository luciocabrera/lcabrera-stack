type IsInLastViewportArgs = {
  readonly documentHeight: number;
  readonly scrollTop: number;
  readonly viewportHeight: number;
};

export const isInLastViewport = ({
  documentHeight,
  scrollTop,
  viewportHeight,
}: IsInLastViewportArgs) =>
  scrollTop > viewportHeight &&
  documentHeight - scrollTop - viewportHeight < viewportHeight;
