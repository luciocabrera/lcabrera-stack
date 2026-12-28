import type { SubmitEvent } from 'react';

import { use, useRef, useState } from 'react';

import type { FormConfirmation } from '#ui/components/Form/Form.types';

import {
  useAllowFormLeave,
  useReadFormConfirmation,
  useSubmitForm,
} from '#ui/components/Form/contexts/FormContext/actions';
import { useGetFormSubmission } from '#ui/components/Form/contexts/FormContext/selectors';
import { shouldConfirm } from '#ui/contexts/ConfirmationContext';
import { ConfirmationContext } from '#ui/contexts/ConfirmationContext/ConfirmationContext.context';

type AskedConfirmation = {
  readonly confirmation: FormConfirmation;
  readonly isOpen: boolean;
};

type PendingSubmit = {
  readonly form: HTMLFormElement;
  readonly submitter: HTMLElement | null;
};

export const useConfirmSubmit = (onSend: () => void) => {
  const setting = use(ConfirmationContext);
  const submission = useGetFormSubmission();
  const allowLeave = useAllowFormLeave();
  const submitForm = useSubmitForm();
  const readConfirmation = useReadFormConfirmation();
  const pendingRef = useRef<PendingSubmit>(undefined);
  const isConfirmedRef = useRef(false);
  const [asked, setAsked] = useState<AskedConfirmation>();

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    if (!submitForm()) {
      event.preventDefault();
      return;
    }

    const confirmation = isConfirmedRef.current
      ? undefined
      : readConfirmation();

    if (
      confirmation === undefined ||
      !shouldConfirm({ kind: confirmation.kind, setting })
    ) {
      if (submission === 'navigation') allowLeave();
      onSend();
      return;
    }

    event.preventDefault();
    pendingRef.current = {
      form: event.currentTarget,
      submitter: event.nativeEvent.submitter,
    };
    setAsked({ confirmation, isOpen: true });
  };

  const closeDialog = () => {
    setAsked((current) => current && { ...current, isOpen: false });
  };

  const handleConfirm = () => {
    closeDialog();
    isConfirmedRef.current = true;
    pendingRef.current?.form.requestSubmit(pendingRef.current.submitter);
    isConfirmedRef.current = false;
  };

  return { asked, closeDialog, handleConfirm, handleSubmit };
};
