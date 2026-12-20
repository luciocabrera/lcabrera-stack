import { useFieldsStore } from '#ui/components/Form/contexts/FormContext/useFieldsStore.hook';
import { useMetaStore } from '#ui/components/Form/contexts/FormContext/useMetaStore.hook';
import { getFirstInvalidAccessor } from '#ui/components/Form/utils/getFirstInvalidAccessor.util';

import { useGetFormLeafFields } from './useGetFormLeafFields.hook';

export const useGetAccessorToFocus = () => {
  const leafFields = useGetFormLeafFields();
  const isSubmitting = useMetaStore((state) => state.isSubmitting);

  return useFieldsStore(({ errors, isErrorFocusPending }) =>
    isErrorFocusPending && !isSubmitting
      ? getFirstInvalidAccessor({ errors, leafFields })
      : undefined,
  );
};
