import type { PermissionSet } from './permissions.types.ts';

type CanGrantArgs<TKey extends string> = {
  readonly granter: PermissionSet<TKey>;
  readonly isSystemRole: boolean;
  readonly permissions: readonly NoInfer<TKey>[];
};

export const canGrant = <TKey extends string>({
  granter,
  isSystemRole,
  permissions,
}: CanGrantArgs<TKey>) =>
  granter.isOwner ||
  (!isSystemRole && permissions.every((key) => granter.has(key)));
