import type { AgendaProps } from '#ui/components/Agenda/Agenda.types';

export type AgendaToolbarControlProps = Pick<
  AgendaProps,
  'getDateHref' | 'onNavigate'
> & {
  readonly date: string;
  readonly label: string;
};
