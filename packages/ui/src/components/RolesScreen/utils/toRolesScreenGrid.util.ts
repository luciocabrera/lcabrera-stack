import type {
  RolesScreenPermission,
  RolesScreenProps,
  RolesScreenRow,
} from '../RolesScreen.types';

type ToRolesScreenGridArgs = Pick<
  RolesScreenProps,
  'permissions' | 'resourceLabels'
>;

export const toRolesScreenGrid = ({
  permissions,
  resourceLabels = {},
}: ToRolesScreenGridArgs) => {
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
      label: resourceLabels[resource] ?? resource,
      permissions: cells,
      resource,
    })),
  };
};
