/**
 * Scrolls a table sideways when the control that takes the keyboard focus is under a pinned column.
 * `scroll-padding` cannot do it: the browser would then also scroll for a control inside the pinned column itself.
 * A text field shows its focus for a click too, so a pressed control is left alone: moving it would put the caret somewhere else.
 * It waits a frame, because the browser scrolls the control into view after the focus event.
 */
import type { FocusEvent } from 'react';

import { getPinnedOverlap } from './getPinnedOverlap.util';

const FLOATING_LAYER = '[popover], dialog';

const readPinnedEdges = (container: HTMLElement) => {
  const headers = [
    ...container.querySelectorAll<HTMLElement>(':scope thead [data-pin-side]'),
  ].filter(({ offsetWidth }) => offsetWidth !== 0);
  const boundsOf = (side: string) =>
    headers
      .filter(({ dataset }) => dataset.pinSide === side)
      .map((header) => header.getBoundingClientRect());

  return {
    isPinned: headers[0] !== undefined,
    lefts: boundsOf('right').map(({ left }) => left),
    rights: boundsOf('left').map(({ right }) => right),
  };
};

const readRingWidth = (control: HTMLElement) => {
  const { outlineOffset, outlineStyle, outlineWidth } =
    getComputedStyle(control);

  if (outlineStyle === 'none') return 0;

  return Math.max(
    0,
    Number(outlineOffset.replace('px', '')) +
      Number(outlineWidth.replace('px', '')),
  );
};

type ScrollClearArgs = {
  readonly container: HTMLElement;
  readonly control: HTMLElement;
};

const scrollClear = ({ container, control }: ScrollClearArgs) => {
  const { isPinned, lefts, rights } = readPinnedEdges(container);

  if (!isPinned || !control.matches(':focus-visible')) return;

  const { left } = container.getBoundingClientRect();
  const start = left + container.clientLeft;
  const edges = control.getBoundingClientRect();
  const ring = readRingWidth(control);

  container.scrollLeft += getPinnedOverlap({
    control: { left: edges.left - ring, right: edges.right + ring },
    view: {
      left: Math.max(start, ...rights),
      right: Math.min(start + container.clientWidth, ...lefts),
    },
  });
};

export const keepFocusClearOfPinned = ({
  currentTarget,
  target,
}: FocusEvent<HTMLTableElement>) => {
  const cell = target.closest('td, th');
  const container = currentTarget.parentElement;

  if (
    cell === null ||
    container === null ||
    target.matches(':active') ||
    cell.matches('[data-pin-side]') ||
    cell.contains(target.closest(FLOATING_LAYER))
  )
    return;

  requestAnimationFrame(() => {
    scrollClear({ container, control: target });
  });
};
