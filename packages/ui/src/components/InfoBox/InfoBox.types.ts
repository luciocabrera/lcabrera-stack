import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef } from 'react';

export type InfoBoxProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'className' | 'style'
> & {
  readonly customStylex?: StyleXStyles;
  readonly tone?: InfoBoxTone;
};

export type InfoBoxTone = 'error' | 'info' | 'neutral' | 'success' | 'warning';
