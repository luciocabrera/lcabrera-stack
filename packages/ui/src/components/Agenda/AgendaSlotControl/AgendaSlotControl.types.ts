import type {
  AgendaSelection,
  AgendaSlotCell,
} from '#ui/components/Agenda/Agenda.types';

export type AgendaSlotControlProps = {
  readonly cellKey: string;
  readonly isTabStop: boolean;
  readonly selection: AgendaSelection;
  readonly slotCell: AgendaSlotCell;
};
