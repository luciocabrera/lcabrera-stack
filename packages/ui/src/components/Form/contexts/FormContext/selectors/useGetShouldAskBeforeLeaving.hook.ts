import { useMetaStore } from '#ui/components/Form/contexts/FormContext/useMetaStore.hook';

export const useGetShouldAskBeforeLeaving = () =>
  useMetaStore<boolean>((state) => state.shouldAskBeforeLeaving);
