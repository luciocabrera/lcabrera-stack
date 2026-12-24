import type { GlobalNavigationSizePreference } from '#ui/types/globalSettings.types';

import { styles } from '../AppNavigation.stylex';

export const getFooterDensityStyle = (
  navigationSizePreference: GlobalNavigationSizePreference | undefined,
) => {
  if (navigationSizePreference === 'compact') {
    return styles.footerDensityCompact;
  }

  if (navigationSizePreference === 'large') {
    return styles.footerDensityLarge;
  }
};
