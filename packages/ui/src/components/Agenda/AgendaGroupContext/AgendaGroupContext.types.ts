import type { TStore } from '#ui/hooks/useStore.hook';

export type AgendaGroupContextValue = {
  readonly groupStore: TStore<AgendaGroupState>;
};

export type AgendaGroupState = {
  readonly focused: string | undefined;
  readonly hovered: string | undefined;
};
