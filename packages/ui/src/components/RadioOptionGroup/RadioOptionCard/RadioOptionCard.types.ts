import type {
  RadioOption,
  RadioOptionGroupProps,
} from '../RadioOptionGroup.types';

export type RadioOptionCardProps<TValue extends string> = Pick<
  RadioOptionGroupProps<TValue>,
  'name' | 'onChange'
> & {
  readonly id: string;
  readonly isChosen: boolean;
  readonly isDisabled: boolean;
  readonly layout: 'column' | 'grid' | 'list';
  readonly option: RadioOption<TValue>;
};
