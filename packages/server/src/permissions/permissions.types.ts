export type Permission<TKey extends string = string> = {
  readonly action: string;
  /** `action_resource`; never split back, since either part may hold an underscore. */
  readonly key: TKey;
  readonly resource: string;
};

export type PermissionDeclaration = Readonly<Record<string, readonly string[]>>;

export type PermissionKeyOf<TDeclaration extends PermissionDeclaration> = {
  readonly [
    TResource in keyof TDeclaration & string
  ]: `${TDeclaration[TResource][number]}_${TResource}`;
}[keyof TDeclaration & string];

export type PermissionOf<TPermissions extends readonly Permission[]> =
  TPermissions[number]['key'];

export type RoleLabel = {
  readonly description?: string;
  readonly name: string;
};

export type StartingRole<TKey extends string = string> = RoleLabel & {
  /** snake_case, listed once, and never `owner`, which every tenant gets as its system role. */
  readonly key: string;
  readonly permissions: readonly TKey[];
};
