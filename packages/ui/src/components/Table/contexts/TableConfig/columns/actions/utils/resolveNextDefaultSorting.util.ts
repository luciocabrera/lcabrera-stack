type ResolveNextDefaultSortingArgs = {
  readonly isDefaultKept: boolean;
  readonly isStartRestored: boolean;
  readonly wasActive: boolean;
};

export const resolveNextDefaultSorting = ({
  isDefaultKept,
  isStartRestored,
  wasActive,
}: ResolveNextDefaultSortingArgs) => {
  if (isDefaultKept) return;
  if (isStartRestored) return true;

  return wasActive ? false : undefined;
};
