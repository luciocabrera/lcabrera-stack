import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithRef } from 'react';

export type ToggleSwitchProps = Omit<
  ComponentPropsWithRef<'input'>,
  'className' | 'onChange' | 'style' | 'type'
> & {
  /** Applied last to the track. */
  readonly customStylex?: StyleXStyles;
  readonly isBusy?: boolean;
  readonly isChecked: boolean;
  readonly isDisabled?: boolean;
  readonly label?: string;
  /** Set on the element rendering `label`, so an `aria-labelledby` can reference it. */
  readonly labelId?: string;
  readonly onChange: (isChecked: boolean) => void;
};
