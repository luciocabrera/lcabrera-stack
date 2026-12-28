import { ConfirmDialog } from '#ui/components/ConfirmDialog';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FormDiscardDialogProps } from './FormDiscardDialog.types';

export const FormDiscardDialog = ({
  isOpen,
  onCancel,
  onConfirm,
}: FormDiscardDialogProps) => {
  const { form } = useTranslations();

  return (
    <ConfirmDialog
      cancelLabel={form.discardCancel}
      confirmLabel={form.discardConfirm}
      description={form.discardDescription}
      isOpen={isOpen}
      onCancel={onCancel}
      onConfirm={onConfirm}
      title={form.discardTitle}
    />
  );
};
