type GetShouldApplyCellFocusArgs = {
  readonly activeElement: Element | null | undefined;
  readonly cell: Element;
};

export const getShouldApplyCellFocus = ({
  activeElement,
  cell,
}: GetShouldApplyCellFocusArgs) => {
  if (!activeElement || activeElement === cell.ownerDocument.body) {
    return true;
  }

  const menu = activeElement.closest('[popover]');

  if (menu !== null && cell.contains(menu)) return false;

  return (
    cell.closest('[role="grid"],[role="treegrid"]')?.contains(activeElement) ??
    false
  );
};
