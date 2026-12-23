import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';

export type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type TitleProps = Omit<ComponentProps<'div'>, 'className' | 'style'> & {
  readonly actions?: ReactNode;
  readonly customStylex?: StyleXStyles;
  /** Reaches the heading element, after its default styles, which set its font size, weight and color; `customStylex` reaches the container. */
  readonly headingStylex?: StyleXStyles;
  readonly icon?: ReactNode;
  readonly level?: TitleLevel;
  /** The `toolbar` variant's density: a tighter block padding and a title size per step. Unset keeps the roomy toolbar with the `md` title size; `plain` ignores it. */
  readonly size?: TitleSize;
  readonly variant?: TitleVariant;
};

export type TitleSize = 'lg' | 'md' | 'sm' | 'xl';

export type TitleVariant = 'plain' | 'toolbar';
