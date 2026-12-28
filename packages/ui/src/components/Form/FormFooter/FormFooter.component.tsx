import {
  useGetFormCancelTo,
  useGetFormMode,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { FormDiscardDialog } from '#ui/components/Form/FormDiscardDialog/FormDiscardDialog.component';

import type { FormFooterProps } from './FormFooter.types';

import { FormFooterActions } from './FormFooterActions';
import { useFormDiscardConfirm } from './hooks';

export const FormFooter = ({ children, ref }: FormFooterProps) => {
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
        <FormDiscardDialog
          isOpen={isConfirmDiscardOpen}
          onCancel={handleCancelConfirm}
          onConfirm={handleAcceptConfirm}
        />
      )}
    </>
  );
};
