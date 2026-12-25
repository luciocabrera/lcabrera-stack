import type {
  RolesScreenPermission,
  RolesScreenRow,
} from '../RolesScreen.types';

export const toRolesScreenGrid = (
  permissions: readonly RolesScreenPermission[],
) => {
  const actions = new Set<string>();
  const byResource = new Map<string, Map<string, RolesScreenPermission>>();

  for (const permission of permissions) {
    const { action, resource } = permission;
    const cells = byResource.get(resource) ?? new Map();

    actions.add(action);
    cells.set(action, permission);
    byResource.set(resource, cells);
  }

  return {
    actions: [...actions],
    rows: [...byResource].map(([resource, cells]): RolesScreenRow => ({
      permissions: cells,
      resource,
    })),
  };
};
