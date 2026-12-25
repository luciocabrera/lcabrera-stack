import type {
  AgendaLayout,
  AgendaSelection,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

export type AgendaGridProps = {
  readonly label: string;
  readonly layout: AgendaLayout;
  readonly resourceCount: number;
  readonly selection: AgendaSelection;
  readonly texts: Translations['agenda'];
};
