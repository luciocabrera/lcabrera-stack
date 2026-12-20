type HasScrollMovedTriggerArgs = {
  readonly anchorElement: HTMLElement;
  readonly anchorRect: Pick<DOMRect, 'left' | 'top'>;
  readonly target: EventTarget | null;
};

export const hasScrollMovedTrigger = ({
  anchorElement,
  anchorRect,
  target,
}: HasScrollMovedTriggerArgs) => {
  if (!(target instanceof Node) || !target.contains(anchorElement)) {
    return false;
  }

  const { left, top } = anchorElement.getBoundingClientRect();

  return left !== anchorRect.left || top !== anchorRect.top;
};
