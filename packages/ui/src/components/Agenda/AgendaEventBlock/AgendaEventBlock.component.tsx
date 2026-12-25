import * as stylex from '@stylexjs/stylex';

import {
  AGENDA,
  AGENDA_DEFAULT_TONE,
} from '#ui/components/Agenda/Agenda.constants';
import {
  agendaStyles,
  agendaToneStyles,
} from '#ui/components/Agenda/Agenda.stylex';
import { Tooltip } from '#ui/components/Tooltip';

import type { AgendaEventBlockProps } from './AgendaEventBlock.types';

export const AgendaEventBlock = ({
  block,
  isTabStop,
  onSelectEvent,
}: AgendaEventBlockProps) => {
  const { event } = block;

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
      )}
    >
      <Tooltip content={`${event.label}\n${block.times}`}>
        <button
          aria-label={block.name}
          {...{ [AGENDA.targetAttribute]: block.key }}
          onClick={() => onSelectEvent?.(event)}
          tabIndex={isTabStop ? 0 : -1}
          type='button'
          {...stylex.props(
            agendaStyles.event,
            event.kind === 'timeOff'
              ? agendaStyles.timeOff
              : agendaToneStyles[event.tone ?? AGENDA_DEFAULT_TONE],
          )}
        >
          <span
            {...stylex.props(agendaStyles.blockText, agendaStyles.eventLabel)}
          >
            {event.label}
          </span>
          <span {...stylex.props(agendaStyles.blockText)}>{block.times}</span>
        </button>
      </Tooltip>
    </div>
  );
};
