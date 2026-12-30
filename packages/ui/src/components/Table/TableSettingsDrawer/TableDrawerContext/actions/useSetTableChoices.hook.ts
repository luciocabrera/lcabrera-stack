import type { TableDrawerChoicesState } from '../TableDrawerContext.types';

import { useTableDrawerContextValue } from '../useTableDrawerContextValue.hook';

export const useSetTableChoices = () => {
  const { choicesStore } = useTableDrawerContextValue();

  return (choices: Partial<TableDrawerChoicesState>) => {
    choicesStore.set(choices);
  };
};
