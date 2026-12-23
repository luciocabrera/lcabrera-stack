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
