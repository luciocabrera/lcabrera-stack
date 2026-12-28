import * as stylex from '@stylexjs/stylex';

import {
  AGENDA,
  AGENDA_DEFAULT_TONE,
} from '#ui/components/Agenda/Agenda.constants';
import {
  agendaStyles,
  agendaToneStyles,
} from '#ui/components/Agenda/Agenda.stylex';
import { AgendaEventMarks } from '#ui/components/Agenda/AgendaEventMarks/AgendaEventMarks.component';
import { useIsAgendaGroupActive } from '#ui/components/Agenda/AgendaGroupContext/useIsAgendaGroupActive.hook';
import { Tooltip } from '#ui/components/Tooltip';

import type { AgendaEventBlockProps } from './AgendaEventBlock.types';

export const AgendaEventBlock = ({
  block,
  details,
  isTabStop,
  onSelectEvent,
}: AgendaEventBlockProps) => {
  const { event } = block;
  const isGroupActive = useIsAgendaGroupActive(block.groupId);
  const isOpened = details?.key === block.key;
  const marks = event.marks ?? [];
  const label = (
    <span
      {...stylex.props(
        agendaStyles.eventLabel,
        agendaStyles.eventLabelLines(block.span),
      )}
    >
      {event.label}
    </span>
  );

  return (
    <div
      {...stylex.props(
        agendaStyles.block,
        agendaStyles.blockPlace(
          block.offset,
          block.span,
          block.lane,
          block.lanes,
        ),
        isOpened && agendaStyles.blockOpened,
      )}
    >
      <Tooltip
        content={[
          event.label,
          ...marks.map((mark) => mark.label),
          block.times,
          block.part,
        ]
          .filter((line) => line !== undefined)
          .join('\n')}
      >
        <button
          aria-label={block.name}
          {...{ [AGENDA.targetAttribute]: block.key }}
          onClick={() => {
            onSelectEvent?.(event);
            details?.onOpen(block.key);
          }}
          ref={isOpened ? details.anchorRef : undefined}
          tabIndex={isTabStop ? 0 : -1}
          type='button'
          {...stylex.props(
            agendaStyles.event,
            isOpened && agendaStyles.eventOpened,
            event.kind === 'timeOff'
              ? agendaStyles.timeOff
              : agendaToneStyles[event.tone ?? AGENDA_DEFAULT_TONE],
            isGroupActive && agendaStyles.eventGrouped,
          )}
        >
          {marks.length === 0 ? (
            label
          ) : (
            <span {...stylex.props(agendaStyles.blockLine)}>
              {label}
              <AgendaEventMarks marks={marks} />
            </span>
          )}
          <span {...stylex.props(agendaStyles.blockText)}>{block.times}</span>
        </button>
      </Tooltip>
    </div>
  );
};
