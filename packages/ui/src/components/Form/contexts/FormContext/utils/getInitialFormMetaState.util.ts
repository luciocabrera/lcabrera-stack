import type {
  FieldNode,
  FormFooterAction,
  FormMode,
  FormProps,
  FormSubmission,
  LeafFieldDef,
} from '#ui/components/Form/Form.types';

import { NO_FOOTER_ACTIONS } from '../FormContext.constants';

type GetInitialFormMetaStateArgs<TValues extends Record<string, unknown>> = {
  readonly cancelLabel: string;
  readonly cancelTo?: string;
  readonly fields: readonly FieldNode<TValues>[];
  readonly footerActions?: readonly FormFooterAction<TValues>[];
  readonly formId: string;
  readonly hasSubmit?: boolean;
  readonly leafFields: readonly LeafFieldDef<TValues>[];
  readonly mode: FormMode;
  readonly onValuesChange?: NonNullable<FormProps<TValues>['onValuesChange']>;
  readonly shouldAskBeforeLeaving: boolean;
  readonly submission?: FormSubmission;
  readonly submitLabel: string;
  readonly toConfirmation?: NonNullable<FormProps<TValues>['toConfirmation']>;
};

export const getInitialFormMetaState = <
  TValues extends Record<string, unknown>,
>({
  cancelLabel,
  cancelTo,
  fields,
  footerActions = NO_FOOTER_ACTIONS,
  formId,
  hasSubmit = true,
  leafFields,
  mode,
  onValuesChange,
  shouldAskBeforeLeaving,
  submission = 'navigation',
  submitLabel,
  toConfirmation,
}: GetInitialFormMetaStateArgs<TValues>) => {
  return {
    cancelLabel,
    cancelTo,
    fields,
    footerActions,
    formId,
    hasSubmit,
    isLeaveAllowed: false,
    isSubmitting: false,
    leafFields,
    mode,
    onValuesChange,
    shouldAskBeforeLeaving,
    submission,
    submitLabel,
    toConfirmation,
  };
};
