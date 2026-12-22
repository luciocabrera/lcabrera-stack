export type LoginFunctionTarget = {
  /** The role that may run the function; PUBLIC may not. */
  readonly role: string;
  readonly schema: string;
};

export type TenantTable = {
  readonly schema: string;
  readonly table: string;
};
