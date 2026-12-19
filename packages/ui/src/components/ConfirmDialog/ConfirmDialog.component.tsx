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
  title,
}: ConfirmDialogProps) => {
  const translations = useTranslations();

  return (
    <Modal
      footer={
        <ActionButtons
          actions={[
            {
              label: confirmLabel ?? translations.common.confirm,
              onClick: onConfirm,
              variant: 'error',
            },
            {
              label: cancelLabel ?? translations.common.cancel,
              onClick: onCancel,
              variant: 'outline',
            },
          ]}
        />
      }
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
    >
      {Boolean(description) && <p>{description}</p>}
    </Modal>
  );
};
