import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaGridHead } from '#ui/components/Agenda/AgendaGridHead/AgendaGridHead.component';
import { AgendaSlotRow } from '#ui/components/Agenda/AgendaSlotRow/AgendaSlotRow.component';
import { useAgendaRovingFocus } from '#ui/components/Agenda/hooks/useAgendaRovingFocus.hook';

import type { AgendaGridProps } from './AgendaGrid.types';

export const AgendaGrid = ({
  label,
  layout,
  resourceCount,
  selection,
  texts,
}: AgendaGridProps) => {
  const { gridProps, tabStopKey } = useAgendaRovingFocus({
    targets: layout.targets,
  });
  const isGrid = layout.targets.length > 0;

  return (
    <div {...stylex.props(agendaStyles.scroller)}>
      <table
        aria-label={label}
        {...(isGrid ? gridProps : undefined)}
        role={isGrid ? 'grid' : undefined}
        {...stylex.props(agendaStyles.table(layout.columns.length))}
      >
        <colgroup>
          <col {...stylex.props(agendaStyles.timeColumn)} />
          {layout.columns.map(({ key }) => (
            <col key={key} />
          ))}
        </colgroup>
        <AgendaGridHead
          columns={layout.columns}
          days={layout.days}
          resourceCount={resourceCount}
          timeLabel={texts.time}
        />
        <tbody>
          {layout.rows.map((row) => (
            <AgendaSlotRow
              closedLabel={texts.closed}
              key={row.key}
              row={row}
              selection={selection}
              tabStopKey={tabStopKey}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
