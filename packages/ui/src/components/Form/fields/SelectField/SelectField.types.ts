import type {
  FieldOption,
  SelectFieldDef,
} from '#ui/components/Form/Form.types';

export type ResolveSelectedValuesArgs = {
  readonly mode: 'multi' | 'single';
  readonly options: readonly FieldOption[];
  readonly value: unknown;
};

export type SelectFieldProps<TValues extends Record<string, unknown>> = {
  readonly field: SelectFieldDef<TValues>;
};
