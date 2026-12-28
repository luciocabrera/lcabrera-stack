import type { ColorFieldDef } from '#ui/components/Form/Form.types';

export type ColorFieldProps<TValues extends Record<string, unknown>> = {
  readonly field: ColorFieldDef<TValues>;
};
