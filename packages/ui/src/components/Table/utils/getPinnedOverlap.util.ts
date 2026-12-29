type GetPinnedOverlapArgs = {
  readonly control: HorizontalEdges;
  readonly view: HorizontalEdges;
};

type HorizontalEdges = {
  readonly left: number;
  readonly right: number;
};

export const getPinnedOverlap = ({ control, view }: GetPinnedOverlapArgs) => {
  const beforeStart = control.left - view.left;
  const beyondEnd = control.right - view.right;

  return beforeStart < 0
    ? beforeStart
    : Math.max(0, Math.min(beforeStart, beyondEnd));
};
