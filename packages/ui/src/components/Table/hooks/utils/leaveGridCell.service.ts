/** Goes back from a control to the cell that holds it, unless Escape has something of its own to close there. */
type LeaveGridCellArgs = {
  readonly key: string;
  readonly target: EventTarget;
};

export const leaveGridCell = ({ key, target }: LeaveGridCellArgs) => {
  if (key !== 'Escape' || !(target instanceof HTMLElement)) return false;

  const cell = target.parentElement?.closest<HTMLElement>('[role="gridcell"]');
  const layer = target.closest('[popover], dialog');

  if (
    !cell ||
    cell.contains(layer) ||
    target.getAttribute('aria-expanded') === 'true'
  )
    return false;

  cell.focus();

  return true;
};
