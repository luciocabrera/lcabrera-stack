import type { RolesScreenChange } from '../RolesScreen.types';

type ToRolesScreenChangeArgs = {
  readonly grantedKeys: readonly string[];
  readonly roleKeys: readonly string[];
};

export const toRolesScreenChange = ({
  grantedKeys,
  roleKeys,
}: ToRolesScreenChangeArgs): RolesScreenChange => {
  const held = new Set(roleKeys);
  const granted = new Set(grantedKeys);

  return {
    addedKeys: grantedKeys.filter((key) => !held.has(key)),
    grantedKeys,
    removedKeys: roleKeys.filter((key) => !granted.has(key)),
  };
};
