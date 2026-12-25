import * as stylex from '@stylexjs/stylex';

import {
  AGENDA_FORMATS,
  AGENDA_VIEW_DAYS,
} from '#ui/components/Agenda/Agenda.constants';
import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaToolbarControl } from '#ui/components/Agenda/AgendaToolbarControl/AgendaToolbarControl.component';
import { addPlainDays } from '#ui/components/Agenda/utils/addPlainDays.util';
import { formatAgendaRange } from '#ui/components/Agenda/utils/formatAgendaRange.util';

import type { AgendaToolbarProps } from './AgendaToolbar.types';

export const AgendaToolbar = ({
  date,
  days,
  getDateHref,
  locale,
  onNavigate,
  texts,
  today,
  view,
}: AgendaToolbarProps) => {
  const step = AGENDA_VIEW_DAYS[view];
  const controls = [
    {
      date: addPlainDays({ date, days: -step }),
      label: texts.previous[view],
      name: 'previous',
    },
    ...(today === undefined
      ? []
      : [{ date: today, label: texts.today, name: 'today' }]),
    {
      date: addPlainDays({ date, days: step }),
      label: texts.next[view],
      name: 'next',
    },
  ];

  return (
    <div {...stylex.props(agendaStyles.toolbar)}>
      <p aria-live='polite' {...stylex.props(agendaStyles.toolbarTitle)}>
        {formatAgendaRange({
          end: days.at(-1)?.date ?? date,
          locale,
          options:
            view === 'day' ? AGENDA_FORMATS.dayTitle : AGENDA_FORMATS.weekTitle,
          start: days.at(0)?.date ?? date,
        })}
      </p>
      {controls.map((control) => (
        <AgendaToolbarControl
          date={control.date}
          getDateHref={getDateHref}
          key={control.name}
          label={control.label}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
};
