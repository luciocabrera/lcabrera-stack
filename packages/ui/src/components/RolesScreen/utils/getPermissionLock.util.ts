import type {
  RolesScreenLabels,
  RolesScreenPermission,
} from '../RolesScreen.types';

type GetPermissionLockArgs = {
  readonly grantableKeys: ReadonlySet<string> | undefined;
  readonly labels: Pick<RolesScreenLabels, 'notGrantable' | 'retired'>;
  readonly permission: RolesScreenPermission;
};

export const getPermissionLock = ({
  grantableKeys,
  labels,
  permission: { isRetired = false, key },
}: GetPermissionLockArgs) => {
  if (isRetired) return labels.retired;
  if (grantableKeys?.has(key) === false) return labels.notGrantable;

  return undefined;
};
