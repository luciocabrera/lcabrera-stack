import type { FocusEvent, PointerEvent } from 'react';

import type { AgendaBlock } from '#ui/components/Agenda/Agenda.types';
import type { AgendaGroupState } from '#ui/components/Agenda/AgendaGroupContext/AgendaGroupContext.types';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';
import { readAgendaTargetKey } from '#ui/components/Agenda/utils/readAgendaTargetKey.util';
import { useStore } from '#ui/hooks/useStore.hook';

export const useAgendaGroupTracking = (blocks: readonly AgendaBlock[]) => {
  const groupStore = useStore<AgendaGroupState>({
    focused: undefined,
    hovered: undefined,
  });

  const findGroupId = (element: Element) => {
    const target = element.closest(AGENDA.targetSelector) ?? element;
    const targetKey = readAgendaTargetKey(target);

    return blocks.find(({ key }) => key === targetKey)?.groupId;
  };

  return {
    groupProps: {
      onBlur: () => {
        groupStore.set({ focused: undefined });
      },
      onFocus: ({ target }: FocusEvent<HTMLElement>) => {
        groupStore.set({ focused: findGroupId(target) });
      },
      onPointerLeave: () => {
        groupStore.set({ hovered: undefined });
      },
      onPointerOver: ({ target }: PointerEvent<HTMLElement>) => {
        groupStore.set({
          hovered: target instanceof Element ? findGroupId(target) : undefined,
        });
      },
    },
    groupStore,
  };
};
