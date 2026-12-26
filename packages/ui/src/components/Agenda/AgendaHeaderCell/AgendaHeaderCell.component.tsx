import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';
import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { Tooltip } from '#ui/components/Tooltip';
import { useResizeObserver } from '#ui/hooks/useResizeObserver.hook';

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
  const fitRef = useRef<HTMLDivElement>(null);
  const cutRef = useRef<HTMLSpanElement>(null);
  const isCut = focus.cutKeys.has(headerKey);
  const tabIndex = headerKey === focus.tabStopKey ? 0 : -1;

  const getTarget = () => (isCut ? cutRef : fitRef).current;
  const onMeasure = (element: HTMLElement) => {
    focus.onMeasure({
      isCut: element.scrollWidth > element.clientWidth,
      key: headerKey,
    });
  };

  useResizeObserver({ getTarget, onMeasure });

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
      {isCut ? (
        <div {...stylex.props(agendaStyles.headerFrame)}>
          <Tooltip content={text} isOpen={focus.focusKey === headerKey}>
            <span ref={cutRef} {...stylex.props(agendaStyles.headerText)}>
              {children}
            </span>
          </Tooltip>
        </div>
      ) : (
        <div ref={fitRef} {...stylex.props(agendaStyles.headerText)}>
          {children}
        </div>
      )}
    </th>
  );
};
