import type { StyleXStyles } from '@stylexjs/stylex';
import type { KeyboardEvent, ReactNode } from 'react';

import type { TableRowAction } from '#ui/components/Table/Table.types';
import type {
  DesignSystemColor,
  DesignSystemSize,
} from '#ui/types/design-system.types';

export type TableRowActionControlProps = {
  readonly action: TableRowAction;
  readonly ariaLabel?: string;
  readonly customStylex?: StyleXStyles;
  readonly icon?: ReactNode;
  readonly isLoadingState?: boolean;
  readonly onActivate?: () => void;
  readonly onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  readonly reasonId?: string;
  readonly size: DesignSystemSize;
  readonly tooltipContent?: string;
  readonly variant: DesignSystemColor;
};
