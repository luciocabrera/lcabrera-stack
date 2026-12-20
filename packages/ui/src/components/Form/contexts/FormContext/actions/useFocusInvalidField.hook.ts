import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';
import { getFieldPartIds } from '#ui/components/Form/FormFieldChrome/utils/getFieldPartIds.util';
import { findFieldControl } from '#ui/components/Form/utils/findFieldControl.util';

export const useFocusInvalidField = () => {
  const { fieldsStore } = useFormContextValue();

  return (fieldId: string) => {
    if (!fieldsStore.get().isErrorFocusPending) return;

    fieldsStore.set({ isErrorFocusPending: false });

    const control = findFieldControl(fieldId);
    const shown =
      control ?? document.getElementById(getFieldPartIds(fieldId).errorId);

    control?.focus({ focusVisible: true, preventScroll: true });

    if (shown && 'scrollIntoView' in shown) {
      shown.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
  };
};
