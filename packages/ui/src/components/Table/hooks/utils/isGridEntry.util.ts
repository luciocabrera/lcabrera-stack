type IsGridEntryArgs = {
  readonly grid: EventTarget | null | undefined;
  readonly target: EventTarget | null | undefined;
};

export const isGridEntry = ({ grid, target }: IsGridEntryArgs) =>
  target === grid ||
  (target instanceof Element && target.getAttribute('role') === 'rowgroup');
