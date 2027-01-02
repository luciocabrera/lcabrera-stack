/** The width at which a header cell shows its heading, sort sign and buttons in full. It is read from an unseen copy, because a heading that is cut off does not tell how wide it is. */
export const measureHeadingWidth = (handle: HTMLElement) => {
  const row = handle.parentElement;
  const cell = handle.closest('th');

  if (row === null || cell === null) return 0;

  const copy = row.cloneNode(true) as HTMLElement;
  copy.style.cssText = 'position:absolute;visibility:hidden;width:max-content';
  for (const child of copy.children) {
    (child as HTMLElement).style.contain = 'none';
  }
  cell.append(copy);

  const { width } = copy.getBoundingClientRect();
  copy.remove();

  return (
    width +
    cell.getBoundingClientRect().width -
    row.getBoundingClientRect().width
  );
};
