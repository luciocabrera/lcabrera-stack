/**
 * The box a table menu has to stay in: as wide as the table, but as high as the window.
 * The menu is drawn over the page, so a short table must not push it onto its own button, and a tall one must not let it leave the window.
 */

import type { BoundsRect } from '../TableActionsPopover.types';

type GetMenuBoundsArgs = {
  readonly containerElement: HTMLElement | null;
  readonly viewport: Pick<BoundsRect, 'height' | 'width'>;
};

export const getMenuBounds = ({
  containerElement,
  viewport: { height, width },
}: GetMenuBoundsArgs): BoundsRect => {
  const horizontal = containerElement?.getBoundingClientRect() ?? {
    left: 0,
    right: width,
    width,
  };

  return {
    bottom: height,
    height,
    left: horizontal.left,
    right: horizontal.right,
    top: 0,
    width: horizontal.width,
  };
};
