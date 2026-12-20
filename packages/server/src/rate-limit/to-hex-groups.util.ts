export const toHexGroups = (groups: readonly number[]) =>
  groups.map((group) => group.toString(16)).join(':');
