import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { TitleLevel } from '#ui/components/Title/Title.types';

export type SidePanelTitleProps = ComponentPropsWithoutRef<'h2'> & {
  readonly icon?: ReactNode;
  readonly level?: TitleLevel;
};
