import * as stylex from '@stylexjs/stylex';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';

import type { AgendaEventMarksProps } from './AgendaEventMarks.types';

export const AgendaEventMarks = ({ marks }: AgendaEventMarksProps) =>
  marks.map(({ icon, key, label }) =>
    icon === undefined ? (
      <span key={key} {...stylex.props(agendaStyles.mark)}>
        {label}
      </span>
    ) : (
      <span
        aria-label={label}
        key={key}
        role='img'
        {...stylex.props(agendaStyles.markIcon)}
      >
        {icon}
      </span>
    ),
  );
