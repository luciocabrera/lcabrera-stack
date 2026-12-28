import type { ConfirmDialogProps } from '#ui/components/ConfirmDialog/ConfirmDialog.types';

export type FormDiscardDialogProps = Pick<
  ConfirmDialogProps,
  'isOpen' | 'onCancel' | 'onConfirm'
>;
