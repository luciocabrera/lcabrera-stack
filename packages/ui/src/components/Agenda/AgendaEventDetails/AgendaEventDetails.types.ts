import type { ReactNode } from 'react';

import type { AgendaEventDetailsArgs } from '#ui/components/Agenda/Agenda.types';

export type AgendaEventDetailsProps = {
  readonly anchor: HTMLElement;
  readonly label: string;
  readonly onClose: () => void;
  readonly renderContent: (args: AgendaEventDetailsArgs) => ReactNode;
};
