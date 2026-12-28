type GetScrollDriftArgs = {
  readonly anchorElement: HTMLElement;
  readonly anchorRect: Position;
  readonly drift: Position;
  readonly target: EventTarget | null;
};

type Position = Pick<DOMRect, 'left' | 'top'>;

export const getScrollDrift = ({
  anchorElement,
  anchorRect,
  drift,
  target,
}: GetScrollDriftArgs) => {
  if (!(target instanceof Node) || !target.contains(anchorElement)) return;

  const { left, top } = anchorElement.getBoundingClientRect();

  return {
    left: drift.left + left - anchorRect.left,
    top: drift.top + top - anchorRect.top,
  };
};
