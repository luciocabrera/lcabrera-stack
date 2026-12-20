import { useState } from 'react';

import { useGetFormCancelTo } from '#ui/components/Form/contexts/FormContext/selectors';
import { useBackNavigate } from '#ui/hooks';

export const useFormDiscardConfirm = () => {
  const cancelTo = useGetFormCancelTo();
  const goBack = useBackNavigate();
  const [isConfirmDiscardOpen, setIsConfirmDiscardOpen] = useState(false);

  const leaveForm = () => {
    if (cancelTo !== undefined) {
      goBack(cancelTo);
    }
  };

  const handleCancelClick = (isDirty: boolean) => {
    if (isDirty) {
      setIsConfirmDiscardOpen(true);
      return;
    }

    leaveForm();
  };

  const handleAcceptConfirm = () => {
    setIsConfirmDiscardOpen(false);
    leaveForm();
  };

  const handleCancelConfirm = () => {
    setIsConfirmDiscardOpen(false);
  };

  return {
    handleAcceptConfirm,
    handleCancelClick,
    handleCancelConfirm,
    isConfirmDiscardOpen,
  };
};
