import { use, useState } from 'react';

import type { ConfirmDialogProps } from '#ui/components/ConfirmDialog/ConfirmDialog.types';
import type { ConfirmationKinds } from '#ui/contexts/ConfirmationContext';

import { shouldConfirm } from '#ui/contexts/ConfirmationContext';
import { ConfirmationContext } from '#ui/contexts/ConfirmationContext/ConfirmationContext.context';

type UseConfirmedActionArgs = {
  readonly kind: ConfirmationKinds;
  /** Runs in the click that goes ahead: the button's own, or the dialog's confirm button. */
  readonly onConfirm?: () => void;
  /** Set for a button that submits a form: the form's id, when the button is outside it, and the button's name and value. */
  readonly submit?: ConfirmDialogProps['submit'];
};

export const useConfirmedAction = ({
  kind,
  onConfirm,
  submit,
}: UseConfirmedActionArgs) => {
  const setting = use(ConfirmationContext);
  const [isOpen, setIsOpen] = useState(false);

  const close = () => {
    setIsOpen(false);
  };

  const dialogProps = {
    isOpen,
    onCancel: close,
    onConfirm: () => {
      close();
      onConfirm?.();
    },
    submit,
  };

  if (shouldConfirm({ kind, setting })) {
    return {
      buttonProps: {
        onClick: () => {
          setIsOpen(true);
        },
        type: 'button' as const,
      },
      dialogProps,
    };
  }

  return {
    buttonProps: {
      ...submit,
      onClick: () => {
        onConfirm?.();
      },
      type: submit === undefined ? ('button' as const) : ('submit' as const),
    },
    dialogProps,
  };
};
