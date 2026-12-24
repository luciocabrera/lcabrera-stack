import { ConfirmDialog } from '#ui/components/ConfirmDialog';
import {
  useGetFormCancelTo,
  useGetFormMode,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FormFooterProps } from './FormFooter.types';

import { FormFooterActions } from './FormFooterActions';
import { useFormDiscardConfirm } from './hooks';

export const FormFooter = ({ children, ref }: FormFooterProps) => {
  const translations = useTranslations();
  const mode = useGetFormMode();
  const isCancelable = useGetFormCancelTo() !== undefined;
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
      <FormFooterActions onCancelClick={handleCancelClick} ref={ref}>
        {children}
      </FormFooterActions>
      {isCancelable && (
        <ConfirmDialog
          cancelLabel={translations.form.discardCancel}
          confirmLabel={translations.form.discardConfirm}
          description={translations.form.discardDescription}
          isOpen={isConfirmDiscardOpen}
          onCancel={handleCancelConfirm}
          onConfirm={handleAcceptConfirm}
          title={translations.form.discardTitle}
        />
      )}
    </>
  );
};
