import { useStoreSelector } from '#ui/hooks/useStoreSelector.hook';

import { useAgendaGroupContextValue } from './useAgendaGroupContextValue.hook';

export const useIsAgendaGroupActive = (groupId: string | undefined) => {
  const { groupStore } = useAgendaGroupContextValue();

  return useStoreSelector({
    selector: ({ focused, hovered }) =>
      groupId !== undefined && (focused === groupId || hovered === groupId),
    store: groupStore,
  });
};
