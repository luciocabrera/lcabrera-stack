import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaSlotCell } from '#ui/components/Agenda/AgendaSlotCell/AgendaSlotCell.component';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { AgendaSlotRowProps } from './AgendaSlotRow.types';

export const AgendaSlotRow = ({
  closedLabel,
  row,
  selection,
  tabStopKey,
}: AgendaSlotRowProps) => (
  <tr>
    <th scope='row' {...stylex.props(agendaStyles.rowHeader)}>
      <span {...stylex.props(!row.isHour && accessibility.visuallyHidden)}>
        {row.label}
      </span>
    </th>
    {row.cells.map((cell) => (
      <AgendaSlotCell
        cell={cell}
        closedLabel={closedLabel}
        isHour={row.isHour}
        key={cell.key}
        selection={selection}
        tabStopKey={tabStopKey}
      />
    ))}
  </tr>
);
