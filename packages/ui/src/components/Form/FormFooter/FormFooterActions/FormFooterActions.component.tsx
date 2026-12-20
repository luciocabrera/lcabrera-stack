import * as stylex from '@stylexjs/stylex';
import { useFetcher, useNavigation } from 'react-router';

import type { ActionButtonDescriptor } from '#ui/components/ActionButtons';

import { ActionButtons } from '#ui/components/ActionButtons';
import {
  useGetFormCancelLabel,
  useGetFormCancelTo,
  useGetFormId,
  useGetFormLeafFields,
  useGetFormMode,
  useGetFormSubmission,
  useGetFormSubmitLabel,
  useGetIsFormDirty,
} from '#ui/components/Form/contexts/FormContext/selectors';

import type { FormFooterActionsProps } from './FormFooterActions.types';

import { styles } from './FormFooterActions.stylex';

export const FormFooterActions = ({
  children,
  onCancelClick,
}: FormFooterActionsProps) => {
  const mode = useGetFormMode();
  const formId = useGetFormId();
  const submission = useGetFormSubmission();
  const cancelLabel = useGetFormCancelLabel();
  const cancelTo = useGetFormCancelTo();
  const submitLabel = useGetFormSubmitLabel();
  const leafFields = useGetFormLeafFields();
  const isDirty = useGetIsFormDirty(leafFields.map((field) => field.accessor));
  const navigation = useNavigation();
  const fetcher = useFetcher({ key: formId });

  if (mode === 'view') {
    return;
  }

  const isSubmitting =
    submission === 'fetcher'
      ? fetcher.state !== 'idle'
      : navigation.state === 'submitting' &&
        navigation.formData?.get('formId') === formId;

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
    <div {...stylex.props(styles.footer)}>
      <ActionButtons actions={actions} isBusy={isSubmitting} />
      {children}
    </div>
  );
};
