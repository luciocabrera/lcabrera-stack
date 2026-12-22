import { getNewTabRel } from './getNewTabRel.util';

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
    ? { rel: getNewTabRel(rel), target: target ?? '_blank' }
    : { rel, target };
