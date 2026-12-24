import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithRef } from 'react';

import type { DesignSystemSize } from '#ui/types/design-system.types';

export type TextareaProps = Omit<
  ComponentPropsWithRef<'textarea'>,
  'className' | 'style'
> & {
  readonly customStylex?: StyleXStyles;
  readonly label?: string;
  /** Lines the field grows to before it scrolls, 20 by default; `rows` wins when it is larger. */
  readonly maxRows?: number;
  /** Sets the font size, padding and corner radius; the height grows with the text from `rows` lines to `maxRows`. */
  readonly size?: DesignSystemSize;
};
