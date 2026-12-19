import { ActionButtons } from '#ui/components/ActionButtons';
import { Modal } from '#ui/components/Modal';
import { useLabels } from '#ui/hooks/useLabels.hook';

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
  const labels = useLabels();

  return (
    <Modal
      footer={
        <ActionButtons
          actions={[
            {
              key: 'confirm',
              label: confirmLabel ?? labels.common.confirm,
              onClick: onConfirm,
              variant: 'error',
            },
            {
              key: 'cancel',
              label: cancelLabel ?? labels.common.cancel,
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
