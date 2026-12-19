import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { isFormDirty } from '#ui/components/Form/utils/isFormDirty.util';
import { validateFields } from '#ui/components/Form/utils/validateFields.util';
import { useLabels } from '#ui/hooks/useLabels.hook';

export const useSubmitForm = <TValues extends Record<string, unknown>>() => {
  const labels = useLabels();
  const { fieldsStore, metaStore } = useFormContextValue<TValues>();

  return () => {
    const metaState = metaStore.get();
    const fieldsState = fieldsStore.get();
    if (!fieldsState || !metaState) return true;

    const { initialValues, values } = fieldsState;
    const { leafFields, mode } = metaState;

    if (mode === 'edit') {
      const accessors = leafFields.map((field) => field.accessor);
      const dirty = isFormDirty({
        accessors,
        currentValues: values,
        initialValues,
      });
      if (!dirty) return false;
    }

    const errors = validateFields({ labels: labels.form, leafFields, values });
    fieldsStore.set({ errors });

    return Object.keys(errors).length === 0;
  };
};
