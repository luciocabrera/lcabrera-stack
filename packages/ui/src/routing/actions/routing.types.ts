export type PersistCookieEntry = {
  /** The value is the key of a named theme, so it need not be `light` or `dark`. */
  readonly isNamedTheme?: boolean;
  readonly key?: string;
  readonly searchParamKey: string;
  readonly searchParamValue: string;
  readonly value?: string;
};
