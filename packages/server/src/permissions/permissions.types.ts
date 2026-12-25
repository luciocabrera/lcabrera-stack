import type {
  ColumnReference,
  QueryFilter,
} from '../db/query-builder/query-builder.types.ts';

export type OwnFilters =
  | { readonly allowed: false }
  | {
      readonly allowed: true;
      /** Empty when the wider key is held, so the read keeps every row. */
      readonly filters: readonly QueryFilter<ColumnReference>[];
    };

export type OwnRule = {
  /** Holds the person's user id, or one of `values` when they are given. */
  readonly column: ColumnReference;
  /** What marks a row as the person's, read for them beforehand; an empty list matches no row. */
  readonly values?: readonly unknown[];
};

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

export type PermissionSet<TKey extends string = string> = ReadonlySet<TKey> & {
  /** Whether the person holds the tenant's system role. */
  readonly isOwner: boolean;
};

export type RoleLabel = {
  readonly description?: string;
  readonly name: string;
};

export type StartingRole<TKey extends string = string> = RoleLabel & {
  /** snake_case, listed once, and never `owner`, which every tenant gets as its system role. */
  readonly key: string;
  readonly permissions: readonly TKey[];
};
