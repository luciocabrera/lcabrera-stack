type IsAtOffsetArgs = {
  readonly container: HTMLElement;
  readonly top: number;
};

/** A browser may round the offset it was given to a device pixel. */
export const isAtOffset = ({ container, top }: IsAtOffsetArgs) =>
  Math.abs(container.scrollTop - top) <= 1;
