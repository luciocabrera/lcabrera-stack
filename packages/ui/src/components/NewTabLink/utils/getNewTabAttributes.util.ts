type GetNewTabAttributesArgs = {
  readonly opensInNewTab: boolean;
  readonly rel: string | undefined;
  readonly target: string | undefined;
};

export const getNewTabAttributes = ({
  opensInNewTab,
  rel,
  target,
}: GetNewTabAttributesArgs) =>
  opensInNewTab
    ? { rel: rel ?? 'noopener', target: target ?? '_blank' }
    : { rel, target };
