import * as stylex from '@stylexjs/stylex';

import { useLocale } from '#ui/hooks/useLocale.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { AgendaProps } from './Agenda.types';

import { AGENDA } from './Agenda.constants';
import { agendaStyles } from './Agenda.stylex';
import { AgendaGrid } from './AgendaGrid/AgendaGrid.component';
import { AgendaToolbar } from './AgendaToolbar/AgendaToolbar.component';
import { getAgendaLayout } from './utils/getAgendaLayout.util';

export const Agenda = ({
  customStylex,
  date,
  endHour,
  events = [],
  getDateHref,
  getSlotHref,
  label,
  onNavigate,
  onSelectEvent,
  onSelectSlot,
  openRanges,
  renderEventDetails,
  resources,
  slotMinutes = AGENDA.defaultSlotMinutes,
  startHour,
  timeZone,
  today,
  view,
  weekStartsOn = AGENDA.defaultWeekStartsOn,
}: AgendaProps) => {
  const locale = useLocale();
  const { agenda: texts } = useTranslations();
  const layout = getAgendaLayout({
    date,
    endHour,
    events,
    isSelectable: getSlotHref !== undefined || onSelectSlot !== undefined,
    locale,
    openRanges,
    resources,
    slotMinutes,
    startHour,
    texts,
    timeZone,
    today,
    view,
    weekStartsOn,
  });
  const hasToolbar = Boolean(getDateHref ?? onNavigate);

  return (
    <div {...stylex.props(agendaStyles.root, customStylex)}>
      {hasToolbar && (
        <AgendaToolbar
          date={date}
          days={layout.days}
          getDateHref={getDateHref}
          locale={locale}
          onNavigate={onNavigate}
          texts={texts}
          today={today}
          view={view}
        />
      )}
      <AgendaGrid
        label={label}
        layout={layout}
        renderEventDetails={renderEventDetails}
        resourceCount={resources.length}
        selection={{ getSlotHref, onSelectEvent, onSelectSlot }}
        texts={texts}
      />
    </div>
  );
};
