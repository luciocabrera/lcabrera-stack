import type { StartingRole } from './permissions.types.ts';

import { assertPermissionName } from './assert-permission-name.util.ts';
import { OWNER_ROLE } from './permissions.constants.ts';

export const assertStartingRoles = (roles: readonly StartingRole[]) => {
  const keys = new Set<string>();

  for (const { key } of roles) {
    assertPermissionName({ name: key, part: 'role' });

    if (key === OWNER_ROLE.key) {
      throw new RangeError(
        `The role "${OWNER_ROLE.key}" is the system role every tenant gets, so it is not a starting role.`,
      );
    }

    if (keys.has(key)) {
      throw new RangeError(`The role "${key}" is listed twice.`);
    }

    keys.add(key);
  }
};
