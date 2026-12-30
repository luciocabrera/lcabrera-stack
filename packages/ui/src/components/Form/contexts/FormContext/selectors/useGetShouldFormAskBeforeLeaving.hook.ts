import { useMetaStore } from '#ui/components/Form/contexts/FormContext/useMetaStore.hook';

export const useGetShouldFormAskBeforeLeaving = () =>
  useMetaStore<boolean>((state) => state.shouldAskBeforeLeaving);
