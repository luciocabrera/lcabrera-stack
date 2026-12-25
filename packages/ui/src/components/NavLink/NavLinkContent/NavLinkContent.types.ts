import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

export type NavLinkContentProps = {
  readonly children: ReactNode;
  readonly icon?: ReactNode;
  readonly iconStylex?: StyleXStyles;
  readonly isBusy: boolean;
  readonly isIconOnly: boolean;
  readonly isInline: boolean;
  readonly isLabelWrapped: boolean;
  readonly labelStylex?: StyleXStyles;
  readonly opensInNewTab: boolean;
};
