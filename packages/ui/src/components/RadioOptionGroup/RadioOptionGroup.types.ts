import type { AriaAttributes } from 'react';

export type RadioOption<TValue extends string = string> = {
  readonly description?: string;
  readonly label: string;
  readonly value: TValue;
};

export type RadioOptionGroupProps<TValue extends string = string> = Pick<
  AriaAttributes,
  'aria-describedby' | 'aria-invalid' | 'aria-labelledby' | 'aria-required'
> & {
  readonly name: string;
  readonly onChange: (value: TValue) => void;
  readonly options: readonly RadioOption<TValue>[];
  readonly value: TValue;
};
