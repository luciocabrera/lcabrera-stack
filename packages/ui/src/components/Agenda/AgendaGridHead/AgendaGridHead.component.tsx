import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaHeaderLabel } from '#ui/components/Agenda/AgendaHeaderLabel/AgendaHeaderLabel.component';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { AgendaGridHeadProps } from './AgendaGridHead.types';

export const AgendaGridHead = ({
  columns,
  days,
  resourceCount,
  timeLabel,
}: AgendaGridHeadProps) => (
  <thead {...stylex.props(agendaStyles.head)}>
    <tr>
      <th rowSpan={2} scope='col' {...stylex.props(agendaStyles.corner)}>
        <span {...stylex.props(accessibility.visuallyHidden)}>{timeLabel}</span>
      </th>
      {days.map((day) => (
        <th
          aria-current={day.isToday ? 'date' : undefined}
          colSpan={resourceCount}
          key={day.date}
          scope='colgroup'
          {...stylex.props(
            agendaStyles.columnHeader,
            agendaStyles.columnHeaderDayStart,
            day.isToday && agendaStyles.columnHeaderToday,
          )}
        >
          <AgendaHeaderLabel text={day.label}>
            <time dateTime={day.date}>{day.label}</time>
          </AgendaHeaderLabel>
        </th>
      ))}
    </tr>
    <tr>
      {columns.map(({ isDayStart, key, resource }) => (
        <th
          key={key}
          scope='col'
          {...stylex.props(
            agendaStyles.columnHeader,
            isDayStart && agendaStyles.columnHeaderDayStart,
          )}
        >
          <AgendaHeaderLabel text={resource.label}>
            {resource.color !== undefined && (
              <span
                aria-hidden='true'
                {...stylex.props(agendaStyles.marker(resource.color))}
              />
            )}
            {resource.label}
          </AgendaHeaderLabel>
        </th>
      ))}
    </tr>
  </thead>
);
