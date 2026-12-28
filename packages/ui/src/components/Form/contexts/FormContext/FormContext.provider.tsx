import { useEffect, useId } from 'react';

import { useStore } from '#ui/hooks';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { ProvideStoreContext } from '#ui/hooks/utils/provideStoreContext.util';
import { syncStoreFromProps } from '#ui/hooks/utils/syncStoreFromProps.util';

import type {
  FormContextValue,
  FormFieldsState,
  FormMetaState,
  FormProviderProps,
} from './FormContext.types';

import { flattenFields } from '../../utils/flattenFields.util';
import { NO_FOOTER_ACTIONS } from './FormContext.constants';
import { FormContext } from './FormContext.context';
import { getInitialFieldsState } from './utils/getInitialFieldsState.util';
import { getInitialFormMetaState } from './utils/getInitialFormMetaState.util';

export const FormProvider = <TValues extends Record<string, unknown>>({
  cancelLabel,
  cancelTo,
  children,
  fields,
  footerActions,
  hasSubmit = true,
  initialValues,
  mode,
  onValuesChange,
  serverErrors,
  shouldAskBeforeLeaving = cancelTo !== undefined,
  submission,
  submitLabel,
  toConfirmation,
}: FormProviderProps<TValues>) => {
  const translations = useTranslations();
  const resolvedCancelLabel = cancelLabel ?? translations.form.cancel;
  const resolvedSubmitLabel = submitLabel ?? translations.form.submit;
  const formId = useId();
  const leafFields = flattenFields(fields);

  const fieldsStore = useStore<FormFieldsState<TValues>>(
    getInitialFieldsState({ initialValues, leafFields, serverErrors }),
  );
  const metaStore = useStore<FormMetaState<TValues>>(
    getInitialFormMetaState({
      cancelLabel: resolvedCancelLabel,
      cancelTo,
      fields,
      footerActions,
      formId,
      hasSubmit,
      leafFields,
      mode,
      onValuesChange,
      shouldAskBeforeLeaving,
      submission,
      submitLabel: resolvedSubmitLabel,
      toConfirmation,
    }),
  );

  useEffect(() => {
    if (!serverErrors) return;
    syncStoreFromProps({ next: { errors: serverErrors }, store: fieldsStore });
  }, [fieldsStore, serverErrors]);

  useEffect(() => {
    syncStoreFromProps({
      next: {
        cancelLabel: resolvedCancelLabel,
        cancelTo,
        footerActions: footerActions ?? NO_FOOTER_ACTIONS,
        hasSubmit,
        mode,
        onValuesChange,
        shouldAskBeforeLeaving,
        submitLabel: resolvedSubmitLabel,
        toConfirmation,
      },
      store: metaStore,
    });
  }, [
    cancelTo,
    footerActions,
    hasSubmit,
    metaStore,
    mode,
    onValuesChange,
    resolvedCancelLabel,
    resolvedSubmitLabel,
    shouldAskBeforeLeaving,
    toConfirmation,
  ]);

  useEffect(() => {
    if (metaStore.get().fields === fields) return;
    syncStoreFromProps({
      next: { fields, leafFields: flattenFields(fields) },
      store: metaStore,
    });
  }, [fields, metaStore]);

  const value: FormContextValue<TValues> = { fieldsStore, metaStore };

  return (
    <ProvideStoreContext context={FormContext} value={value}>
      {children}
    </ProvideStoreContext>
  );
};
