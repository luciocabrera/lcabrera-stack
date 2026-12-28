import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { getInitialValues } from '#ui/components/Form/utils/getInitialValues.util';
import { mergeSavedValues } from '#ui/components/Form/utils/mergeSavedValues.util';

type SetSavedFormValuesArgs = {
  readonly initialValues: Record<string, unknown> | undefined;
  readonly sent: Record<string, unknown>;
};

export const useSetSavedFormValues = () => {
  const { fieldsStore, metaStore } = useFormContextValue();

  return ({ initialValues, sent }: SetSavedFormValuesArgs) => {
    const { leafFields } = metaStore.get();
    const saved = getInitialValues({ initialValues, leafFields });

    fieldsStore.set({
      errors: {},
      initialValues: saved,
      values: mergeSavedValues({
        accessors: leafFields.map(({ accessor }) => accessor),
        current: fieldsStore.get().values,
        saved,
        sent,
      }),
    });
  };
};
