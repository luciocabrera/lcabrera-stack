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
  if (isStartRestored) return true;

  return wasActive && !isDefaultKept ? false : undefined;
};
