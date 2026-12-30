import { useStoreSelector } from '#ui/hooks/useStoreSelector.hook';

import type { TableDrawerChoicesState } from './TableDrawerContext.types';

import { useTableDrawerContextValue } from './useTableDrawerContextValue.hook';

export const useChoicesStore = <TSelected>(
  selector: (state: TableDrawerChoicesState) => TSelected,
) => {
  const { choicesStore } = useTableDrawerContextValue();

  return useStoreSelector({ selector, store: choicesStore });
};
