import { ActionButtons } from '#ui/components/ActionButtons';

import type { FormPreviewToggleProps } from './FormPreviewToggle.types';

import { styles } from '../FormPreview.stylex';

export const FormPreviewToggle = <TValue extends string>({
  label,
  onChange,
  options,
  value,
}: FormPreviewToggleProps<TValue>) => {
  if (options.length < 2) return;

  return (
    <ActionButtons
      actions={options.map((option) => ({
        'aria-pressed': option.value === value,
        customStylex: styles.toggleOption,
        key: option.value,
        label: option.label,
        onClick: () => onChange(option.value),
        variant: option.value === value ? 'primary' : 'outline',
      }))}
      aria-label={label}
      customStylex={styles.toggle}
      role='group'
    />
  );
};
