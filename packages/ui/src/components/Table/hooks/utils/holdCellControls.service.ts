/**
 * A grid is one Tab stop, but an app renders links and fields of its own in the
 * cells and rows mount while the reader scrolls. This takes those controls out of
 * the tab order, except in the cell the focus is in, where Tab goes through them.
 */
const HELD = 'data-held-tab-index';

const CONTROLS =
  '[role="gridcell"] :is(a[href], audio, button, iframe, input, select, summary, textarea, video, [contenteditable], [tabindex])';

const isInOwnLayer = (control: Element) => {
  const layer = control.closest('[popover], dialog');

  return layer?.closest('[role="gridcell"]') instanceof Element;
};

const holdControl = (control: HTMLElement) => {
  if (control.tabIndex < 0) return;

  control.setAttribute(HELD, control.getAttribute('tabindex') ?? '');
  control.setAttribute('tabindex', '-1');
};

const releaseControl = (control: HTMLElement) => {
  const authored = control.getAttribute(HELD);

  if (authored === null) return;

  control.removeAttribute(HELD);
  control.removeAttribute('tabindex');

  if (authored !== '') control.setAttribute('tabindex', authored);
};

const holdCells = (body: HTMLElement) => {
  const { activeElement } = body.ownerDocument;
  const openCell = activeElement?.parentElement?.closest('[role="gridcell"]');

  for (const control of body.querySelectorAll<HTMLElement>(CONTROLS)) {
    if (isInOwnLayer(control)) continue;

    if (openCell?.contains(control)) releaseControl(control);
    else holdControl(control);
  }
};

export const holdCellControls = (body: HTMLElement | null) => {
  if (body === null) return;

  const hold = () => {
    holdCells(body);
  };
  const observer = new MutationObserver(hold);

  hold();
  observer.observe(body, {
    attributeFilter: ['tabindex'],
    childList: true,
    subtree: true,
  });
  body.addEventListener('focusin', hold);
  body.addEventListener('focusout', hold);

  return () => {
    observer.disconnect();
    body.removeEventListener('focusin', hold);
    body.removeEventListener('focusout', hold);
  };
};
