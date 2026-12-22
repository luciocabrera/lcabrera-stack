import { useId, useRef } from 'react';

import { ActionButtons } from '#ui/components/ActionButtons';
import { Modal } from '#ui/components/Modal';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ConfirmDialogProps } from './ConfirmDialog.types';

export const ConfirmDialog = ({
  cancelLabel,
  confirmLabel,
  description,
  isOpen,
  onCancel,
  onConfirm,
  submit,
  title,
}: ConfirmDialogProps) => {
  const translations = useTranslations();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const hasDescription = Boolean(description);
  const DescriptionElement = typeof description === 'string' ? 'p' : 'div';

  return (
    <Modal
      aria-describedby={hasDescription ? descriptionId : undefined}
      footer={
        <ActionButtons
          actions={[
            {
              ...submit,
              label: confirmLabel ?? translations.common.confirm,
              onClick: onConfirm,
              type: submit === undefined ? 'button' : 'submit',
              variant: 'error',
            },
            {
              label: cancelLabel ?? translations.common.cancel,
              onClick: onCancel,
              ref: cancelRef,
              variant: 'outline',
            },
          ]}
        />
      }
      initialFocusRef={cancelRef}
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
    >
      {hasDescription && (
        <DescriptionElement id={descriptionId}>
          {description}
        </DescriptionElement>
      )}
    </Modal>
  );
};
