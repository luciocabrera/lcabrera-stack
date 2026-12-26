import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import type { AgendaHeaderMeasure } from '#ui/components/Agenda/Agenda.types';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaEventDetails } from '#ui/components/Agenda/AgendaEventDetails/AgendaEventDetails.component';
import { AgendaGridHead } from '#ui/components/Agenda/AgendaGridHead/AgendaGridHead.component';
import { AgendaSlotRow } from '#ui/components/Agenda/AgendaSlotRow/AgendaSlotRow.component';
import { useAgendaRovingFocus } from '#ui/components/Agenda/hooks/useAgendaRovingFocus.hook';

import type { AgendaGridProps } from './AgendaGrid.types';

export const AgendaGrid = ({
  label,
  layout,
  renderEventDetails,
  selection,
  texts,
}: AgendaGridProps) => {
  const [cutKeys, setCutKeys] = useState<ReadonlySet<string>>(() => new Set());
  const { focusKey, gridProps, isHeadReachable, tabStopKey } =
    useAgendaRovingFocus({
      cutKeys,
      headers: layout.headers,
      targets: layout.targets,
    });
  const [openedKey, setOpenedKey] = useState<string>();
  const [anchor, setAnchor] = useState<HTMLElement>();
  const openedBlock =
    renderEventDetails === undefined
      ? undefined
      : layout.blocks.find(({ key }) => key === openedKey);

  if (openedKey !== undefined && openedBlock === undefined) {
    setOpenedKey(undefined);
  }

  const onMeasure = ({ isCut, key }: AgendaHeaderMeasure) => {
    setCutKeys((keys) => {
      if (keys.has(key) === isCut) return keys;
      if (isCut) return new Set([...keys, key]);

      return new Set([...keys].filter((cut) => cut !== key));
    });
  };

  const rowSelection = {
    ...selection,
    details:
      renderEventDetails === undefined
        ? undefined
        : {
            anchorRef: (element: HTMLElement | null) => {
              setAnchor(element ?? undefined);
            },
            key: openedKey,
            onOpen: setOpenedKey,
          },
  };

  return (
    <div {...stylex.props(agendaStyles.scroller)}>
      <table
        aria-label={label}
        {...gridProps}
        role={tabStopKey === undefined ? undefined : 'grid'}
        {...stylex.props(agendaStyles.table(layout.columns.length))}
      >
        <colgroup>
          <col {...stylex.props(agendaStyles.timeColumn)} />
          {layout.columns.map(({ key }) => (
            <col key={key} />
          ))}
        </colgroup>
        <AgendaGridHead
          focus={{
            cutKeys,
            focusKey,
            isReachable: isHeadReachable,
            onMeasure,
            tabStopKey,
          }}
          headers={layout.headers}
          timeLabel={texts.time}
        />
        <tbody>
          {layout.rows.map((row) => (
            <AgendaSlotRow
              closedLabel={texts.closed}
              key={row.key}
              row={row}
              selection={rowSelection}
              tabStopKey={tabStopKey}
            />
          ))}
        </tbody>
      </table>
      {renderEventDetails !== undefined &&
        openedBlock !== undefined &&
        anchor !== undefined && (
          <AgendaEventDetails
            anchor={anchor}
            label={openedBlock.name}
            onClose={() => setOpenedKey(undefined)}
            renderContent={(args) =>
              renderEventDetails(openedBlock.event, args)
            }
          />
        )}
    </div>
  );
};
