import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithRef } from 'react';

import type { DesignSystemSize } from '#ui/types/design-system.types';

export type TextareaProps = Omit<
  ComponentPropsWithRef<'textarea'>,
  'className' | 'style'
> & {
  readonly customStylex?: StyleXStyles;
  readonly label?: string;
  /** Sets the font size, padding and corner radius; the height follows `rows` and the reader's resizing. */
  readonly size?: DesignSystemSize;
};
