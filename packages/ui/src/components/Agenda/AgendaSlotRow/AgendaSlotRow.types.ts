import type {
  AgendaRow,
  AgendaSelection,
} from '#ui/components/Agenda/Agenda.types';

export type AgendaSlotRowProps = {
  readonly closedLabel: string;
  readonly row: AgendaRow;
  readonly selection: AgendaSelection;
  readonly tabStopKey: string | undefined;
};
