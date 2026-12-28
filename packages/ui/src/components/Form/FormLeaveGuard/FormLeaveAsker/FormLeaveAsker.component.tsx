import { useStoreSelector } from '#ui/hooks/useStoreSelector.hook';

import type { FormLeaveAskerProps } from './FormLeaveAsker.types';

import { FormLeaveQuestion } from '../FormLeaveQuestion/FormLeaveQuestion.component';
import { useUnsavedFormIds } from './useUnsavedFormIds.hook';

export const FormLeaveAsker = ({ store }: FormLeaveAskerProps) => {
  const sources = useStoreSelector({
    selector: (state) => state.sources,
    store,
  });
  const unsavedFormIds = useUnsavedFormIds(sources);

  return (
    unsavedFormIds.length > 0 && (
      <FormLeaveQuestion sources={sources} unsavedFormIds={unsavedFormIds} />
    )
  );
};
