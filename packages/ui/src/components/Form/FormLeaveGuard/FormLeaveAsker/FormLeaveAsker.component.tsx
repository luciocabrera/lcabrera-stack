import { useStoreSelector } from '#ui/hooks/useStoreSelector.hook';

import type { FormLeaveAskerProps } from './FormLeaveAsker.types';

import { FormLeaveQuestion } from '../FormLeaveQuestion/FormLeaveQuestion.component';
import { useHasUnsavedForm } from './useHasUnsavedForm.hook';

export const FormLeaveAsker = ({ store }: FormLeaveAskerProps) => {
  const sources = useStoreSelector({
    selector: (state) => state.sources,
    store,
  });

  return useHasUnsavedForm(sources) && <FormLeaveQuestion sources={sources} />;
};
