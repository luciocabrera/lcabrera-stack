import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef } from 'react';

export type CardColor =
  | 'default'
  | 'error'
  | 'info'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning';

export type CardProps = ComponentPropsWithoutRef<'div'> & {
  readonly color?: CardColor;
  readonly customStylex?: StyleXStyles;
  readonly elevation?: CardElevation;
  readonly interactive?: CardInteractive;
  readonly padding?: CardPadding;
};

type CardElevation = 'flat' | 'lg' | 'md' | 'sm' | 'xl';

type CardInteractive = 'clickable' | 'hoverable' | 'static';

type CardPadding = 'lg' | 'md' | 'none' | 'sm' | 'xl';
