import { useFormContextValue } from '#ui/components/Form/contexts/FormContext/useFormContextValue.hook';

export const useTakeFormLeavePermission = () => {
  const { metaStore } = useFormContextValue();

  return () => {
    const { isLeaveAllowed } = metaStore.get();

    metaStore.set({ isLeaveAllowed: false });

    return isLeaveAllowed;
  };
};
