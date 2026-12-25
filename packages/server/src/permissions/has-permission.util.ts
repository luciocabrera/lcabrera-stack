type HasPermissionArgs<TKey extends string> = {
  readonly key: NoInfer<TKey>;
  readonly permissions: ReadonlySet<TKey>;
};

export const hasPermission = <TKey extends string>({
  key,
  permissions,
}: HasPermissionArgs<TKey>) => permissions.has(key);
