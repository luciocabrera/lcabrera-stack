type GetPinnedOverlapArgs = {
  readonly control: HorizontalEdges;
  readonly view: HorizontalEdges;
};

type HorizontalEdges = {
  readonly left: number;
  readonly right: number;
};

export const getPinnedOverlap = ({ control, view }: GetPinnedOverlapArgs) =>
  Math.min(control.left - view.left, Math.max(0, control.right - view.right));
