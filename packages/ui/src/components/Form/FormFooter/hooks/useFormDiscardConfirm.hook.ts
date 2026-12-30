import { useState } from 'react';

import {
  useGetFormCancelTo,
  useGetShouldFormAskBeforeLeaving,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { useBackNavigate } from '#ui/hooks';

import { useAllowEveryFormLeave } from './useAllowEveryFormLeave.hook';

export const useFormDiscardConfirm = () => {
  const cancelTo = useGetFormCancelTo();
  const shouldAsk = useGetShouldFormAskBeforeLeaving();
  const goBack = useBackNavigate();
  const allowEveryLeave = useAllowEveryFormLeave();
  const [isConfirmDiscardOpen, setIsConfirmDiscardOpen] = useState(false);

  const leaveForm = () => {
    if (cancelTo !== undefined) {
      goBack(cancelTo);
    }
  };

  const handleCancelClick = (isDirty: boolean) => {
    if (isDirty && shouldAsk) {
      setIsConfirmDiscardOpen(true);
      return;
    }

    leaveForm();
  };

  const handleAcceptConfirm = () => {
    setIsConfirmDiscardOpen(false);
    allowEveryLeave();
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
