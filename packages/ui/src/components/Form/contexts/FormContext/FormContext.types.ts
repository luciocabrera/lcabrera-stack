import type { ReactNode } from 'react';

import type {
  FieldErrors,
  FieldNode,
  FormFooterAction,
  FormMode,
  FormProps,
  FormSubmission,
  LeafFieldDef,
} from '#ui/components/Form/Form.types';
import type { TStore } from '#ui/hooks/useStore.hook';

export type FormContextValue<
  TValues extends Record<string, unknown> = Record<string, unknown>,
> = {
  readonly fieldsStore: TStore<FormFieldsState<TValues>>;
  readonly metaStore: TStore<FormMetaState<TValues>>;
};

export type FormFieldsState<TValues extends Record<string, unknown>> = {
  readonly errors: FieldErrors<TValues>;
  /** Frozen at mount; the dirty-check baseline for `mode: 'edit'`. */
  readonly initialValues: TValues;
  /** Set by a submit, cleared by the focus it asked for or by the next edit. */
  readonly isErrorFocusPending: boolean;
  readonly values: TValues;
};

export type FormMetaState<
  TValues extends Record<string, unknown> = Record<string, unknown>,
> = {
  readonly cancelLabel: string;
  readonly cancelTo?: string;
  readonly fields: readonly FieldNode<TValues>[];
  readonly footerActions: readonly FormFooterAction<TValues>[];
  readonly formId: string;
  readonly hasSubmit: boolean;
  /** Set by the form's own submit and by a confirmed Cancel, for the one navigation that follows. */
  readonly isLeaveAllowed: boolean;
  readonly isSubmitting: boolean;
  readonly leafFields: readonly LeafFieldDef<TValues>[];
  readonly mode: FormMode;
  readonly onValuesChange?: NonNullable<FormProps<TValues>['onValuesChange']>;
  readonly shouldAskBeforeLeaving: boolean;
  readonly submission: FormSubmission;
  readonly submitLabel: string;
  readonly toConfirmation?: NonNullable<FormProps<TValues>['toConfirmation']>;
};

export type FormProviderProps<TValues extends Record<string, unknown>> = Pick<
  FormProps<TValues>,
  | 'cancelLabel'
  | 'cancelTo'
  | 'fields'
  | 'footerActions'
  | 'hasSubmit'
  | 'initialValues'
  | 'mode'
  | 'onValuesChange'
  | 'serverErrors'
  | 'shouldAskBeforeLeaving'
  | 'submission'
  | 'submitLabel'
  | 'toConfirmation'
> & {
  readonly children: ReactNode;
};
