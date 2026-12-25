import type {
  AgendaBlock,
  AgendaSelection,
} from '#ui/components/Agenda/Agenda.types';

export type AgendaEventBlockProps = {
  readonly block: AgendaBlock;
  readonly isTabStop: boolean;
  readonly onSelectEvent: AgendaSelection['onSelectEvent'];
};
