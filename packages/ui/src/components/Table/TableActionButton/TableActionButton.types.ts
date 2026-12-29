import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

export type TableActionButtonProps = {
  readonly ariaLabel: string;
  readonly customStylex?: StyleXStyles;
  readonly isDisabled?: boolean;
  readonly isExpanded?: boolean;
  readonly label: ReactNode;
  readonly menuId: string;
  readonly onClick?: () => void;
  readonly triggerId?: string;
};
