import { measureHeadingWidth } from './measureHeadingWidth.util';

type ResolveResizeMinWidthArgs = {
  readonly drawnWidth?: number;
  readonly handle: HTMLElement;
  readonly maxWidth?: number;
  readonly minWidth: number;
  readonly shouldFitHeading?: boolean;
};

/** Where a resize stops. A column that declares no minimum stops at its heading, or at the width it is drawn at when that is less already, because a resize must not start with a jump. */
export const resolveResizeMinWidth = ({
  drawnWidth = 0,
  handle,
  maxWidth = Number.POSITIVE_INFINITY,
  minWidth,
  shouldFitHeading = false,
}: ResolveResizeMinWidthArgs) =>
  shouldFitHeading
    ? Math.max(
        minWidth,
        Math.min(measureHeadingWidth(handle), drawnWidth, maxWidth),
      )
    : minWidth;
