import * as stylex from '@stylexjs/stylex';

import type { ActionButtonDescriptor } from '#ui/components/ActionButtons';

import { ActionButtons } from '#ui/components/ActionButtons';
import {
  useGetFormCancelLabel,
  useGetFormCancelTo,
  useGetFormFields,
  useGetFormLeafFields,
  useGetFormMode,
  useGetFormSubmitLabel,
  useGetIsFormDirty,
} from '#ui/components/Form/contexts/FormContext/selectors';
import { hasScrollOwningChild } from '#ui/components/Form/FormFields/utils/hasScrollOwningChild.util';
import { useIsFormSubmitting } from '#ui/components/Form/hooks/useIsFormSubmitting.hook';

import type { FormFooterActionsProps } from './FormFooterActions.types';

import { styles } from './FormFooterActions.stylex';

export const FormFooterActions = ({
  children,
  onCancelClick,
  ref,
}: FormFooterActionsProps) => {
  const mode = useGetFormMode();
  const cancelLabel = useGetFormCancelLabel();
  const cancelTo = useGetFormCancelTo();
  const submitLabel = useGetFormSubmitLabel();
  const isTabbed = hasScrollOwningChild(useGetFormFields());
  const leafFields = useGetFormLeafFields();
  const isDirty = useGetIsFormDirty(leafFields.map((field) => field.accessor));
  const isSubmitting = useIsFormSubmitting();

  const isSubmitDisabled = isSubmitting || (mode === 'edit' && !isDirty);

  const handleCancelAction = () => {
    onCancelClick(isDirty);
  };

  const submitAction: ActionButtonDescriptor = {
    isDisabled: isSubmitDisabled,
    label: submitLabel,
    type: 'submit',
    variant: 'primary',
  };

  const cancelAction: ActionButtonDescriptor = {
    label: cancelLabel,
    onClick: handleCancelAction,
    variant: 'outline',
  };

  const actions =
    cancelTo === undefined ? [submitAction] : [submitAction, cancelAction];

  return (
    <div ref={ref} {...stylex.props(styles.sticky)}>
      <div {...stylex.props(styles.footer, isTabbed && styles.tabbed)}>
        <ActionButtons actions={actions} isBusy={isSubmitting} />
        {children}
      </div>
    </div>
  );
};
