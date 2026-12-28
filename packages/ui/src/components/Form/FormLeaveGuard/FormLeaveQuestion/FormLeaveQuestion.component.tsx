import { FormDiscardDialog } from '#ui/components/Form/FormDiscardDialog/FormDiscardDialog.component';

import { useAskBeforeUnload } from './hooks/useAskBeforeUnload.hook';
import { useLeaveBlocker } from './hooks/useLeaveBlocker.hook';

export const FormLeaveQuestion = () => {
  const { hasAsked, isAsking, leave, stay } = useLeaveBlocker();

  useAskBeforeUnload();

  return (
    hasAsked && (
      <FormDiscardDialog isOpen={isAsking} onCancel={stay} onConfirm={leave} />
    )
  );
};
