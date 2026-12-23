import type {
  Permission,
  PermissionDeclaration,
  PermissionKeyOf,
} from './permissions.types.ts';

import { assertPermissionName } from './assert-permission-name.util.ts';

const toPermissions = (declaration: PermissionDeclaration) =>
  Object.entries(declaration).flatMap(([resource, actions]) => {
    assertPermissionName({ name: resource, part: 'resource' });

    return actions.map((action) => {
      assertPermissionName({ name: action, part: 'action' });

      return { action, key: `${action}_${resource}`, resource };
    });
  });

export const definePermissions = <
  const TDeclaration extends PermissionDeclaration,
>(
  declaration: TDeclaration,
) => {
  const permissions = toPermissions(declaration);
  const keys = new Set<string>();

  for (const { key } of permissions) {
    if (keys.has(key)) {
      throw new RangeError(
        `The key "${key}" is declared twice; each action and resource must make a key no other pair makes.`,
      );
    }

    keys.add(key);
  }

  return permissions as readonly Permission<PermissionKeyOf<TDeclaration>>[];
};
