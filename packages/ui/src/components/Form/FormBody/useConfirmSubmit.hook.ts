import type { SubmitEvent } from 'react';

import { use, useRef, useState } from 'react';

import type { FormConfirmation } from '#ui/components/Form/Form.types';

import {
  useReadFormConfirmation,
  useSubmitForm,
} from '#ui/components/Form/contexts/FormContext/actions';
import { shouldConfirm } from '#ui/contexts/ConfirmationContext';
import { ConfirmationContext } from '#ui/contexts/ConfirmationContext/ConfirmationContext.context';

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
  const [confirmation, setConfirmation] = useState<FormConfirmation>();
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    if (!submitForm()) {
      event.preventDefault();
      return;
    }

    if (isConfirmedRef.current) return;

    const nextConfirmation = readConfirmation();

    if (
      nextConfirmation === undefined ||
      !shouldConfirm({ kind: nextConfirmation.kind, setting })
    ) {
      return;
    }

    event.preventDefault();
    pendingRef.current = {
      form: event.currentTarget,
      submitter: event.nativeEvent.submitter,
    };
    setConfirmation(nextConfirmation);
    setIsOpen(true);
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  const handleConfirm = () => {
    setIsOpen(false);
    isConfirmedRef.current = true;
    pendingRef.current?.form.requestSubmit(pendingRef.current.submitter);
    isConfirmedRef.current = false;
  };

  return { confirmation, handleCancel, handleConfirm, handleSubmit, isOpen };
};
