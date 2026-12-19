import { ConfirmDialog } from '#ui/components/ConfirmDialog';
import { useGetFormMode } from '#ui/components/Form/contexts/FormContext/selectors';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { FormFooterProps } from './FormFooter.types';

import { FormFooterActions } from './FormFooterActions';
import { useFormDiscardConfirm } from './hooks';

export const FormFooter = ({ children }: FormFooterProps) => {
  const labels = useLabels();
  const mode = useGetFormMode();
  const {
    handleAcceptConfirm,
    handleCancelClick,
    handleCancelConfirm,
    isConfirmDiscardOpen,
  } = useFormDiscardConfirm();

  if (mode === 'view') {
    return;
  }

  return (
    <>
      <FormFooterActions onCancelClick={handleCancelClick}>
        {children}
      </FormFooterActions>
      <ConfirmDialog
        cancelLabel={labels.form.discardCancel}
        confirmLabel={labels.form.discardConfirm}
        description={labels.form.discardDescription}
        isOpen={isConfirmDiscardOpen}
        onCancel={handleCancelConfirm}
        onConfirm={handleAcceptConfirm}
        title={labels.form.discardTitle}
      />
    </>
  );
};
