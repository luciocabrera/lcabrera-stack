import type { SubmitEvent } from 'react';

import { use, useRef, useState } from 'react';

import type { FormConfirmation } from '#ui/components/Form/Form.types';

import {
  useReadFormConfirmation,
  useSubmitForm,
} from '#ui/components/Form/contexts/FormContext/actions';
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

export const useConfirmSubmit = () => {
  const setting = use(ConfirmationContext);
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

    if (isConfirmedRef.current) return;

    const confirmation = readConfirmation();

    if (
      confirmation === undefined ||
      !shouldConfirm({ kind: confirmation.kind, setting })
    ) {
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
