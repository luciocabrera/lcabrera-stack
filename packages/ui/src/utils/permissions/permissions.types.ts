export type PermissionsSession = {
  /** `null` for a full session; any other value limits it to one purpose and grants no permission. */
  readonly scope: null | string;
};

export type RouteAccess =
  | {
      readonly loginPath: string;
      readonly permissions: ReadonlySet<string>;
      readonly session: 'full';
    }
  | {
      readonly loginPath: string;
      readonly scope: string;
      readonly session: 'scoped';
    }
  | {
      readonly loginPath: string;
      readonly session: 'none';
    };
