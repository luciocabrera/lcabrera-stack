import type {
  AgendaCell,
  AgendaSelection,
} from '#ui/components/Agenda/Agenda.types';

export type AgendaSlotCellProps = {
  readonly cell: AgendaCell;
  readonly closedLabel: string;
  readonly isHour: boolean;
  readonly selection: AgendaSelection;
  readonly tabStopKey: string | undefined;
};
