import * as stylex from '@stylexjs/stylex';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';
import { AgendaHeaderText } from '#ui/components/Agenda/AgendaHeaderText/AgendaHeaderText.component';

import type { AgendaHeaderCellProps } from './AgendaHeaderCell.types';

export const AgendaHeaderCell = ({
  children,
  colSpan,
  customStylex,
  focus,
  headerKey,
  isCurrent = false,
  scope,
  text,
}: AgendaHeaderCellProps) => {
  const tabIndex = headerKey === focus.tabStopKey ? 0 : -1;

  return (
    <th
      aria-current={isCurrent ? 'date' : undefined}
      colSpan={colSpan}
      scope={scope}
      {...(focus.isReachable
        ? { [AGENDA.targetAttribute]: headerKey, tabIndex }
        : {})}
      {...stylex.props(customStylex)}
    >
      <AgendaHeaderText
        focus={focus}
        headerKey={headerKey}
        key={text}
        text={text}
      >
        {children}
      </AgendaHeaderText>
    </th>
  );
};
