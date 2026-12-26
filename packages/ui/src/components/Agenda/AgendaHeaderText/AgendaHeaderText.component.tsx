import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { Tooltip } from '#ui/components/Tooltip';
import { useResizeObserver } from '#ui/hooks/useResizeObserver.hook';

import type { AgendaHeaderTextProps } from './AgendaHeaderText.types';

export const AgendaHeaderText = ({
  children,
  focus,
  headerKey,
  text,
}: AgendaHeaderTextProps) => {
  const fitRef = useRef<HTMLDivElement>(null);
  const cutRef = useRef<HTMLSpanElement>(null);
  const { cutKeys, focusKey, onMeasure: reportMeasure } = focus;
  const isCut = cutKeys.has(headerKey);

  const getTarget = () => (isCut ? cutRef : fitRef).current;
  const onMeasure = (element: HTMLElement) => {
    reportMeasure({
      isCut: element.scrollWidth > element.clientWidth,
      key: headerKey,
    });
  };

  useResizeObserver({ getTarget, onMeasure });

  return isCut ? (
    <div {...stylex.props(agendaStyles.headerFrame)}>
      <Tooltip content={text} isOpen={focusKey === headerKey}>
        <span ref={cutRef} {...stylex.props(agendaStyles.headerText)}>
          {children}
        </span>
      </Tooltip>
    </div>
  ) : (
    <div ref={fitRef} {...stylex.props(agendaStyles.headerText)}>
      {children}
    </div>
  );
};
