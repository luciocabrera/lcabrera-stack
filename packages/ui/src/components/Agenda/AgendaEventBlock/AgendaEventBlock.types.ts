import type {
  AgendaBlock,
  AgendaSelection,
} from '#ui/components/Agenda/Agenda.types';

export type AgendaEventBlockProps = {
  readonly block: AgendaBlock;
  readonly isTabStop: boolean;
  readonly onOpenDetails: AgendaSelection['onOpenDetails'];
  readonly onSelectEvent: AgendaSelection['onSelectEvent'];
};
