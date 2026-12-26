import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaHeaderCell } from '#ui/components/Agenda/AgendaHeaderCell/AgendaHeaderCell.component';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { AgendaGridHeadProps } from './AgendaGridHead.types';

export const AgendaGridHead = ({
  focus,
  headers,
  timeLabel,
}: AgendaGridHeadProps) => (
  <thead {...stylex.props(agendaStyles.head)}>
    <tr>
      <th rowSpan={2} scope='col' {...stylex.props(agendaStyles.corner)}>
        <span {...stylex.props(accessibility.visuallyHidden)}>{timeLabel}</span>
      </th>
      {headers.days.map(({ day, key, span }) => (
        <AgendaHeaderCell
          colSpan={span}
          customStylex={[
            agendaStyles.columnHeader,
            agendaStyles.columnHeaderDayStart,
            day.isToday && agendaStyles.columnHeaderToday,
          ]}
          focus={focus}
          headerKey={key}
          isCurrent={day.isToday}
          key={key}
          scope='colgroup'
          text={day.label}
        >
          <time dateTime={day.date}>{day.label}</time>
        </AgendaHeaderCell>
      ))}
    </tr>
    <tr>
      {headers.resources.map(({ column, key }) => (
        <AgendaHeaderCell
          customStylex={[
            agendaStyles.columnHeader,
            column.isDayStart && agendaStyles.columnHeaderDayStart,
          ]}
          focus={focus}
          headerKey={key}
          key={key}
          scope='col'
          text={column.resource.label}
        >
          {column.resource.color !== undefined && (
            <span
              aria-hidden='true'
              {...stylex.props(agendaStyles.marker(column.resource.color))}
            />
          )}
          {column.resource.label}
        </AgendaHeaderCell>
      ))}
    </tr>
  </thead>
);
