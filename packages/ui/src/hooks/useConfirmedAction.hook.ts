import type { MouseEvent } from 'react';

import { use, useRef, useState } from 'react';

import type { ConfirmDialogProps } from '#ui/components/ConfirmDialog/ConfirmDialog.types';
import type { ConfirmationKinds } from '#ui/contexts/ConfirmationContext';

import { shouldConfirm } from '#ui/contexts/ConfirmationContext';
import { ConfirmationContext } from '#ui/contexts/ConfirmationContext/ConfirmationContext.context';

import { useIsHydrated } from './useIsHydrated.hook';

type UseConfirmedActionArgs = {
  readonly kind: ConfirmationKinds;
  /** Runs in the click that goes ahead: the button's own, or the dialog's confirm button. */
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
  const pressedButtonRef = useRef<HTMLButtonElement>(undefined);
  const [isOpen, setIsOpen] = useState(false);
  const isAsking = shouldConfirm({ kind, setting });
  const readySubmit = isHydrated || !isAsking ? submit : undefined;

  const close = () => {
    setIsOpen(false);
  };

  return {
    buttonProps: {
      ...readySubmit,
      onClick: (event?: MouseEvent<HTMLButtonElement>) => {
        if (isAsking) {
          event?.preventDefault();
          pressedButtonRef.current = event?.currentTarget;
          setIsOpen(true);
          return;
        }

        onConfirm?.();
      },
      type:
        readySubmit === undefined ? ('button' as const) : ('submit' as const),
    },
    dialogProps: {
      isOpen,
      onCancel: close,
      onConfirm: () => {
        close();
        onConfirm?.();

        if (submit === undefined) return;

        const button = pressedButtonRef.current;
        button?.form?.requestSubmit(button);
      },
    },
  };
};
