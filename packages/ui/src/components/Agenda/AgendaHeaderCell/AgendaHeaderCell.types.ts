import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { AgendaHeadFocus } from '#ui/components/Agenda/Agenda.types';

export type AgendaHeaderCellProps = {
  readonly children: ReactNode;
  readonly colSpan?: number;
  readonly customStylex: StyleXStyles;
  readonly focus: AgendaHeadFocus;
  readonly headerKey: string;
  readonly isCurrent?: boolean;
  readonly scope: 'col' | 'colgroup';
  readonly text: string;
};
