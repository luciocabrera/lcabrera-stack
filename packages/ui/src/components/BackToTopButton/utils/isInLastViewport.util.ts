import { LONG_PAGE_VIEWPORTS } from '../BackToTopButton.constants';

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
  documentHeight > viewportHeight * LONG_PAGE_VIEWPORTS &&
  scrollTop + viewportHeight > documentHeight - viewportHeight;
