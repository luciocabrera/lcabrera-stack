import * as stylex from '@stylexjs/stylex';
import { useRef, useState } from 'react';

import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { Tooltip } from '#ui/components/Tooltip';
import { useResizeObserver } from '#ui/hooks/useResizeObserver.hook';

import type { AgendaHeaderLabelProps } from './AgendaHeaderLabel.types';

export const AgendaHeaderLabel = ({
  children,
  text,
}: AgendaHeaderLabelProps) => {
  const fitRef = useRef<HTMLDivElement>(null);
  const cutRef = useRef<HTMLSpanElement>(null);
  const [isCut, setIsCut] = useState(false);

  const getTarget = () => (isCut ? cutRef : fitRef).current;
  const onMeasure = (element: HTMLElement) => {
    setIsCut(element.scrollWidth > element.clientWidth);
  };

  useResizeObserver({ getTarget, onMeasure });

  return isCut ? (
    <div {...stylex.props(agendaStyles.headerFrame)}>
      <Tooltip content={text}>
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
