import type {
  FieldNode,
  FormMode,
  FormProps,
  FormSubmission,
  LeafFieldDef,
} from '#ui/components/Form/Form.types';

type GetInitialFormMetaStateArgs<TValues extends Record<string, unknown>> = {
  readonly cancelLabel: string;
  readonly cancelTo?: string;
  readonly fields: readonly FieldNode<TValues>[];
  readonly formId: string;
  readonly leafFields: readonly LeafFieldDef<TValues>[];
  readonly mode: FormMode;
  readonly onValuesChange?: NonNullable<FormProps<TValues>['onValuesChange']>;
  readonly submission?: FormSubmission;
  readonly submitLabel: string;
};

export const getInitialFormMetaState = <
  TValues extends Record<string, unknown>,
>({
  cancelLabel,
  cancelTo,
  fields,
  formId,
  leafFields,
  mode,
  onValuesChange,
  submission = 'navigation',
  submitLabel,
}: GetInitialFormMetaStateArgs<TValues>) => {
  return {
    cancelLabel,
    cancelTo,
    fields,
    formId,
    isSubmitting: false,
    leafFields,
    mode,
    onValuesChange,
    submission,
    submitLabel,
  };
};
