import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithRef } from 'react';

import type { DesignSystemSize } from '#ui/types/design-system.types';

export type FileInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'className' | 'defaultValue' | 'size' | 'style' | 'type' | 'value'
> & {
  /** Defaults to the `fileInput.choose` translation, or `fileInput.chooseMultiple` with `multiple`. */
  readonly buttonLabel?: string;
  /** Applied last to the button. */
  readonly customStylex?: StyleXStyles;
  /** Shown until a file is chosen. Defaults to the `fileInput.empty` translation. */
  readonly emptyLabel?: string;
  readonly label?: string;
  /** The button's size on the `Button` scale. Defaults to `sm`. */
  readonly size?: DesignSystemSize;
};
