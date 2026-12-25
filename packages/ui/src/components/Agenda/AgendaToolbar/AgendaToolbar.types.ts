import type {
  AgendaDay,
  AgendaProps,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

export type AgendaToolbarProps = Pick<
  AgendaProps,
  'date' | 'getDateHref' | 'onNavigate' | 'today' | 'view'
> & {
  readonly days: readonly AgendaDay[];
  readonly locale: string;
  readonly texts: Translations['agenda'];
};
