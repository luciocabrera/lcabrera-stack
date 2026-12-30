type CanReachOffsetArgs = {
  readonly container: HTMLElement;
  readonly top: number;
};

/** Whether the content is tall enough for the offset; while it is not, the browser clamps to less. */
export const canReachOffset = ({ container, top }: CanReachOffsetArgs) =>
  container.scrollHeight - container.clientHeight >= top - 1;
