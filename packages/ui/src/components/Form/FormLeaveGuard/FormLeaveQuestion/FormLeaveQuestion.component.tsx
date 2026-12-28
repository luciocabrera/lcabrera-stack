import { FormDiscardDialog } from '#ui/components/Form/FormDiscardDialog/FormDiscardDialog.component';

import type { FormLeaveQuestionProps } from '../FormLeaveGuard.types';

import { useAskBeforeUnload } from './hooks/useAskBeforeUnload.hook';
import { useLeaveBlocker } from './hooks/useLeaveBlocker.hook';

export const FormLeaveQuestion = ({
  sources,
  unsavedFormIds,
}: FormLeaveQuestionProps) => {
  const { hasAsked, isAsking, leave, stay } = useLeaveBlocker(sources);

  useAskBeforeUnload(unsavedFormIds);

  return (
    hasAsked && (
      <FormDiscardDialog isOpen={isAsking} onCancel={stay} onConfirm={leave} />
    )
  );
};
