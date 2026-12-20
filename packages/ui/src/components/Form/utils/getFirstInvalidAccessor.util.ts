import type { FieldErrors, LeafFieldDef } from '#ui/components/Form/Form.types';

type GetFirstInvalidAccessorArgs<TValues extends Record<string, unknown>> = {
  readonly errors: FieldErrors<TValues>;
  readonly leafFields: readonly LeafFieldDef<TValues>[];
};

export const getFirstInvalidAccessor = <
  TValues extends Record<string, unknown>,
>({
  errors,
  leafFields,
}: GetFirstInvalidAccessorArgs<TValues>) =>
  leafFields.find((field) => (errors[field.accessor] ?? '') !== '')?.accessor;
