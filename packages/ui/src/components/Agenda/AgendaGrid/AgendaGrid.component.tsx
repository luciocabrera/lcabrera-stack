import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

import type { AgendaHeaderMeasure } from '#ui/components/Agenda/Agenda.types';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { AgendaEventDetails } from '#ui/components/Agenda/AgendaEventDetails/AgendaEventDetails.component';
import { AgendaGridHead } from '#ui/components/Agenda/AgendaGridHead/AgendaGridHead.component';
import { AgendaGroupContext } from '#ui/components/Agenda/AgendaGroupContext/AgendaGroupContext.context';
import { AgendaSlotRow } from '#ui/components/Agenda/AgendaSlotRow/AgendaSlotRow.component';
import { useAgendaGroupTracking } from '#ui/components/Agenda/hooks/useAgendaGroupTracking.hook';
import { useAgendaRovingFocus } from '#ui/components/Agenda/hooks/useAgendaRovingFocus.hook';
import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';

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
  const { groupProps, groupStore } = useAgendaGroupTracking(layout.blocks);
  const [openedKey, setOpenedKey] = useState<string>();
  const [anchor, setAnchor] = useState<HTMLElement>();

  const close = () => {
    setOpenedKey(undefined);
    anchor?.focus();
  };

  const openedBlock = layout.blocks.find(({ key }) => key === openedKey);
  const details =
    openedBlock === undefined
      ? false
      : (renderEventDetails?.(openedBlock.event, { close }) ?? false);

  if (openedKey !== undefined && details === false) {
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
    <div
      {...groupProps}
      {...stylex.props(agendaStyles.scroller, scrollRoom.bothEdges)}
    >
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
        <AgendaGroupContext value={{ groupStore }}>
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
        </AgendaGroupContext>
      </table>
      {openedBlock !== undefined && anchor !== undefined && (
        <AgendaEventDetails
          anchor={anchor}
          label={openedBlock.name}
          onClose={close}
        >
          {details}
        </AgendaEventDetails>
      )}
    </div>
  );
};
