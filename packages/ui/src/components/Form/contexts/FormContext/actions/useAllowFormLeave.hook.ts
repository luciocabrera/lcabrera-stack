import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { isFormDirty } from '#ui/components/Form/utils/isFormDirty.util';

export const useAllowFormLeave = () => {
  const { fieldsStore, metaStore } = useFormContextValue();

  return () => {
    const { initialValues, values } = fieldsStore.get();
    const { leafFields } = metaStore.get();

    metaStore.set({
      isLeaveAllowed: isFormDirty({
        accessors: leafFields.map((field) => field.accessor),
        currentValues: values,
        initialValues,
      }),
    });
  };
};
