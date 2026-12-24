import { useMetaStore } from '#ui/components/Form/contexts/FormContext/useMetaStore.hook';

export const useGetFormHasSubmit = () =>
  useMetaStore<boolean>((state) => state.hasSubmit);
