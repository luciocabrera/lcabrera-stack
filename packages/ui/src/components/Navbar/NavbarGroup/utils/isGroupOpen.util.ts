import type { GlobalNavigationCollapsedPreference } from '#ui/types/globalSettings.types';

import type { NavbarGroupConfig } from '../../Navbar.types';

type IsGroupOpenArgs = {
  readonly fold: GlobalNavigationCollapsedPreference | undefined;
  readonly group: Pick<NavbarGroupConfig, 'isCollapsible' | 'isInitiallyOpen'>;
};

export const isGroupOpen = ({ fold, group }: IsGroupOpenArgs) => {
  const isInitiallyOpen = group.isInitiallyOpen ?? true;
  const isUnfolded =
    fold === undefined ? isInitiallyOpen : fold !== 'collapsed';

  return group.isCollapsible === false || isUnfolded;
};
