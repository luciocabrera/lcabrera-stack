import type {
  AgendaHeaders,
  AgendaHeadFocus,
} from '#ui/components/Agenda/Agenda.types';

export type AgendaGridHeadProps = {
  readonly focus: AgendaHeadFocus;
  readonly headers: AgendaHeaders;
  readonly timeLabel: string;
};
