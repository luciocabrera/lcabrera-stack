import type { StyleXStyles } from '@stylexjs/stylex';
import type { MouseEventHandler, ReactNode } from 'react';

export type TableActionButtonProps = {
  readonly ariaLabel: string;
  readonly customStylex?: StyleXStyles;
  readonly isDisabled?: boolean;
  readonly isExpanded?: boolean;
  readonly label: ReactNode;
  readonly menuId: string;
  readonly onClick?: MouseEventHandler<HTMLButtonElement>;
  readonly popoverTarget?: string;
  readonly triggerId?: string;
};
