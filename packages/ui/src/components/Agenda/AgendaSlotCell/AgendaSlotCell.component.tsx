import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaEventBlock } from '#ui/components/Agenda/AgendaEventBlock/AgendaEventBlock.component';
import { AgendaSlotControl } from '#ui/components/Agenda/AgendaSlotControl/AgendaSlotControl.component';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';

import type { AgendaSlotCellProps } from './AgendaSlotCell.types';

export const AgendaSlotCell = ({
  cell,
  closedLabel,
  isHour,
  selection,
  tabStopKey,
}: AgendaSlotCellProps) => (
  <td
    {...stylex.props(
      agendaStyles.cell,
      isHour && agendaStyles.cellHour,
      cell.column.isDayStart && agendaStyles.cellDayStart,
      cell.column.isToday && agendaStyles.cellToday,
      cell.state === 'closed' && agendaStyles.cellClosed,
    )}
  >
    {cell.state === 'closed' && (
      <span {...stylex.props(accessibility.visuallyHidden)}>{closedLabel}</span>
    )}
    {cell.slot !== undefined && (
      <AgendaSlotControl
        cellKey={cell.key}
        isTabStop={cell.key === tabStopKey}
        selection={selection}
        slotCell={cell.slot}
      />
    )}
    {cell.blocks.map((block) => (
      <AgendaEventBlock
        block={block}
        isTabStop={block.key === tabStopKey}
        key={block.key}
        onOpenDetails={selection.onOpenDetails}
        onSelectEvent={selection.onSelectEvent}
      />
    ))}
  </td>
);
