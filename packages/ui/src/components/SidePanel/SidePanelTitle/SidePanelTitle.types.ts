import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { TitleLevel } from '#ui/components/Title/Title.types';

export type SidePanelTitleProps = ComponentPropsWithoutRef<'h2'> & {
  /** Applied last, after the title's own styles. */
  readonly customStylex?: StyleXStyles;
  readonly icon?: ReactNode;
  readonly level?: TitleLevel;
};
