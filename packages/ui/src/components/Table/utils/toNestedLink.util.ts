type ToNestedLinkArgs = {
  readonly isNested: boolean | undefined;
  readonly search: string;
  readonly to: string;
};

export const toNestedLink = ({ isNested, search, to }: ToNestedLinkArgs) =>
  isNested === true
    ? { preventScrollReset: true, to: `${to}${search}` }
    : { to };
