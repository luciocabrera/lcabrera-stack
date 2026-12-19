import { use } from 'react';

import {
  useGetGlobalNavigationCollapsedPreference,
  useGetGlobalNavigationSizePreference,
} from '#ui/contexts/GlobalSettingsContext/selectors';

import { NAV_DENSITY } from '../AppNavigation.constants';
import { NavigationPhoneMenuContext } from '../NavigationPhoneMenu/NavigationPhoneMenu.context';

export const useNavigationLayout = () => {
  const isPhoneMenu = use(NavigationPhoneMenuContext);
  const collapsedPreference = useGetGlobalNavigationCollapsedPreference();
  const sizePreference = useGetGlobalNavigationSizePreference();

  const size = isPhoneMenu ? 'large' : (sizePreference ?? 'medium');

  return {
    density: NAV_DENSITY[size],
    isExpanded: isPhoneMenu || collapsedPreference !== 'collapsed',
    size,
  };
};
