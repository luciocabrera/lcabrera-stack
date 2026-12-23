import type { StyleXStyles } from '@stylexjs/stylex';
import type { ChangeEventHandler, ComponentPropsWithRef } from 'react';

export type CheckboxProps = Omit<
  ComponentPropsWithRef<'input'>,
  | 'checked'
  | 'className'
  | 'disabled'
  | 'onChange'
  | 'readOnly'
  | 'style'
  | 'type'
> & {
  /** Applied last to the box. */
  readonly customStylex?: StyleXStyles;
  readonly dataTestId?: string;
  readonly isChecked: boolean;
  readonly isDisabled?: boolean;
  readonly isReadOnly?: boolean;
  /** Drawn beside the box and tied to it by `id`, or by a generated id when there is none. */
  readonly label?: string;
  readonly onChange?: ChangeEventHandler<HTMLInputElement>;
};
