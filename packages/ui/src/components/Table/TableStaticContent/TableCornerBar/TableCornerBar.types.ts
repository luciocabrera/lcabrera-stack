import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

export type TableCornerBarProps = {
  /** The list to sort the cards by, beside the settings button. */
  readonly children?: ReactNode;
  readonly customStylex?: StyleXStyles;
  readonly headerHeight: number;
};
