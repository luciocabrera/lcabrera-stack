import { useSetGlobalNavigationGroupFold } from '#ui/contexts/GlobalSettingsContext/actions';
import { useGetGlobalNavigationGroupFold } from '#ui/contexts/GlobalSettingsContext/selectors';

import type { NavbarGroupConfig } from '../../Navbar.types';

import { isGroupOpen } from '../utils/isGroupOpen.util';

export const useGroupFold = (group: NavbarGroupConfig) => {
  const fold = useGetGlobalNavigationGroupFold(group.id);
  const setGroupFold = useSetGlobalNavigationGroupFold();
  const isOpen = isGroupOpen({ fold, group });

  return {
    isOpen,
    onToggle: () => {
      setGroupFold({
        fold: isOpen ? 'collapsed' : 'expanded',
        groupId: group.id,
      });
    },
  };
};
