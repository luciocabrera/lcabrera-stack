import type { AriaAttributes } from 'react';

export type RadioOption<TValue extends string = string> = {
  readonly description?: string;
  readonly label: string;
  readonly swatch?: string;
  readonly value: TValue;
};

export type RadioOptionGroupProps<TValue extends string = string> = Pick<
  AriaAttributes,
  'aria-describedby' | 'aria-invalid' | 'aria-labelledby' | 'aria-required'
> & {
  /** Draws every option as switched off, and keeps it from being chosen. */
  readonly isDisabled?: boolean;
  /** `'list'` draws the options as plain lines, without a card around each. */
  readonly layout?: 'column' | 'grid' | 'list';
  readonly name: string;
  readonly onChange: (value: TValue) => void;
  readonly options: readonly RadioOption<TValue>[];
  readonly value: TValue;
};
