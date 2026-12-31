/** Goes from a focused cell into its controls: a lone link opens on Enter, anything else takes the focus. */
import { activateGridCellLink } from './activateGridCellLink.util';

type EnterGridCellArgs = {
  readonly key: string;
  readonly target: EventTarget;
};

const CONTROLS =
  'a[href], audio, button, iframe, input, select, summary, textarea, video, [contenteditable], [data-held-tab-index]';

export const enterGridCell = ({ key, target }: EnterGridCellArgs) => {
  if (key !== 'Enter' && key !== 'F2') return false;
  if (
    !(target instanceof HTMLElement) ||
    target.getAttribute('role') !== 'gridcell'
  )
    return false;

  const controls = target.querySelectorAll<HTMLElement>(CONTROLS);

  if (key === 'Enter' && controls.length === 1 && activateGridCellLink(target))
    return true;

  for (const control of controls) {
    control.focus();

    if (target.ownerDocument.activeElement === control) return true;
  }

  return false;
};
