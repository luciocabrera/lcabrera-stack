import type {
  AgendaLayout,
  AgendaProps,
  AgendaSelectionProps,
} from '#ui/components/Agenda/Agenda.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

export type AgendaGridProps = {
  readonly label: string;
  readonly layout: AgendaLayout;
  readonly renderEventDetails: AgendaProps['renderEventDetails'];
  readonly resourceCount: number;
  readonly selection: AgendaSelectionProps;
  readonly texts: Translations['agenda'];
};
