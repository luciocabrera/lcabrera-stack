import type { MouseEvent, SubmitEvent } from 'react';

import { use, useRef, useState } from 'react';

import type { ConfirmDialogProps } from '#ui/components/ConfirmDialog/ConfirmDialog.types';
import type { ConfirmationKinds } from '#ui/contexts/ConfirmationContext';

import { shouldConfirm } from '#ui/contexts/ConfirmationContext';
import { ConfirmationContext } from '#ui/contexts/ConfirmationContext/ConfirmationContext.context';

import { useIsHydrated } from './useIsHydrated.hook';

type PendingSubmit = {
  readonly form: HTMLFormElement | null;
  readonly submitter?: HTMLElement;
};

type UseConfirmedActionArgs = {
  readonly kind: ConfirmationKinds;
  /** Runs once when the action goes ahead: in the click or submit that did not ask, or in the click on the dialog's confirm button. */
  readonly onConfirm?: () => void;
  /** Set for a button that submits a form: the form's id, when the button is outside it, and the button's name and value. */
  readonly submit?: NonNullable<ConfirmDialogProps['submit']>;
};

export const useConfirmedAction = ({
  kind,
  onConfirm,
  submit,
}: UseConfirmedActionArgs) => {
  const setting = use(ConfirmationContext);
  const isHydrated = useIsHydrated();
  const isConfirmedRef = useRef(false);
  const pendingSubmitRef = useRef<PendingSubmit>(undefined);
  const pressedButtonRef = useRef<HTMLButtonElement>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  const isAsking = shouldConfirm({ kind, setting });
  const isReady = isHydrated || !isAsking;

  const ask = (pendingSubmit?: PendingSubmit) => {
    pendingSubmitRef.current = pendingSubmit;
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
  };

  return {
    buttonProps: {
      ...submit,
      ...(submit !== undefined && !isReady && { disabled: true }),
      onClick: (event?: MouseEvent<HTMLButtonElement>) => {
        const button = event?.currentTarget;

        if (isAsking) {
          event?.preventDefault();
          ask(submit && button && { form: button.form, submitter: button });
          return;
        }

        pressedButtonRef.current = button;
        onConfirm?.();
      },
      type: submit === undefined ? ('button' as const) : ('submit' as const),
    },
    dialogProps: {
      isOpen,
      onCancel: close,
      onConfirm: () => {
        close();
        onConfirm?.();

        isConfirmedRef.current = true;
        pendingSubmitRef.current?.form?.requestSubmit(
          pendingSubmitRef.current.submitter,
        );
        isConfirmedRef.current = false;
      },
    },
    formProps: {
      onSubmit: (event: SubmitEvent<HTMLFormElement>) => {
        const { submitter } = event.nativeEvent;

        if (isConfirmedRef.current) return;

        if (isAsking) {
          event.preventDefault();
          ask({
            form: event.currentTarget,
            submitter: submitter ?? undefined,
          });
          return;
        }

        if (submitter !== pressedButtonRef.current) onConfirm?.();

        pressedButtonRef.current = undefined;
      },
    },
    isReady,
  };
};
