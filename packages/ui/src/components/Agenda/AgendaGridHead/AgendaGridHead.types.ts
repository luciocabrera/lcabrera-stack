import type { AgendaLayout } from '#ui/components/Agenda/Agenda.types';

export type AgendaGridHeadProps = Pick<AgendaLayout, 'columns' | 'days'> & {
  readonly resourceCount: number;
  readonly timeLabel: string;
};
