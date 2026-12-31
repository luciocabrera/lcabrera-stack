export const readTextWithoutRowCount = (
  element: Element | null | undefined,
) => {
  const copy = element?.cloneNode(true);

  if (!(copy instanceof Element)) return;

  for (const count of copy.querySelectorAll(
    '[data-testid="table-group-row-count"]',
  ))
    count.remove();

  return copy.textContent;
};
