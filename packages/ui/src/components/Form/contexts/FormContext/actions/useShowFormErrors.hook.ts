import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { validateFields } from '#ui/components/Form/utils/validateFields.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

export const useShowFormErrors = <
  TValues extends Record<string, unknown>,
>() => {
  const translations = useTranslations();
  const { fieldsStore, metaStore } = useFormContextValue<TValues>();

  return () => {
    const { errors, values } = fieldsStore.get();
    const { leafFields } = metaStore.get();

    fieldsStore.set({
      errors: {
        ...errors,
        ...validateFields({
          leafFields,
          translations: translations.form,
          values,
        }),
      },
      isErrorFocusPending: true,
    });
  };
};
