import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { isFormDirty } from '#ui/components/Form/utils/isFormDirty.util';
import { validateFields } from '#ui/components/Form/utils/validateFields.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

export const useSubmitForm = <TValues extends Record<string, unknown>>() => {
  const translations = useTranslations();
  const { fieldsStore, metaStore } = useFormContextValue<TValues>();

  return () => {
    const metaState = metaStore.get();
    const fieldsState = fieldsStore.get();
    if (!fieldsState || !metaState) return true;

    const { initialValues, values } = fieldsState;
    const { hasSubmit, leafFields, mode } = metaState;

    if (!hasSubmit) return false;

    if (mode === 'edit') {
      const accessors = leafFields.map((field) => field.accessor);
      const dirty = isFormDirty({
        accessors,
        currentValues: values,
        initialValues,
      });
      if (!dirty) return false;
    }

    const errors = validateFields({
      leafFields,
      translations: translations.form,
      values,
    });
    fieldsStore.set({ errors, isErrorFocusPending: true });

    return Object.keys(errors).length === 0;
  };
};
