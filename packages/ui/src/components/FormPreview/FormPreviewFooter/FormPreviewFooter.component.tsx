import { useNavigation, useSubmit } from 'react-router';

import { ActionButtons } from '#ui/components/ActionButtons';

import type { FormPreviewSaveChoice } from '../FormPreview.types';
import type { FormPreviewFooterProps } from './FormPreviewFooter.types';

import { styles } from '../FormPreview.stylex';
import { toSaveFormData } from '../utils/toSaveFormData.util';

export const FormPreviewFooter = ({
  action,
  formData,
  keepEditingLabel,
  onClose,
  saveChoices,
  shouldCloseOnSave,
}: FormPreviewFooterProps) => {
  const submit = useSubmit();
  const isNavigating = useNavigation().state !== 'idle';
  const primaryFirst = [...saveChoices.slice(-1), ...saveChoices.slice(0, -1)];

  const save = ({ overrides }: FormPreviewSaveChoice) => {
    void submit(toSaveFormData({ formData, overrides }), {
      action,
      encType: 'multipart/form-data',
      method: 'post',
    });
    if (shouldCloseOnSave) onClose();
  };

  return (
    <ActionButtons
      actions={[
        ...primaryFirst.map((choice, index) => ({
          isDisabled: isNavigating,
          label: choice.label,
          onClick: () => save(choice),
          variant: index === 0 ? ('primary' as const) : ('outline' as const),
        })),
        { label: keepEditingLabel, onClick: onClose, variant: 'outline' },
      ]}
      customStylex={styles.footer}
    />
  );
};
