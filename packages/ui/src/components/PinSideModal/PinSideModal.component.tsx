import { ChoiceModal } from '#ui/components/ChoiceModal';
import { PIN_SIDE_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { withOptionTranslations } from '#ui/utils/withOptionTranslations.util';

import type { PinSideModalProps } from './PinSideModal.types';

export const PinSideModal = ({
  columnLabel,
  isOpen,
  onAccept,
  onCancel,
}: PinSideModalProps) => {
  const translations = useTranslations();

  return (
    <ChoiceModal
      defaultValue='closest-edge'
      description={translations.pinning.sidePrompt(columnLabel)}
      isOpen={isOpen}
      onAccept={onAccept}
      onCancel={onCancel}
      options={withOptionTranslations({
        options: PIN_SIDE_OPTIONS,
        translations: translations.pinSideOptions,
      })}
      radioName='pin-side-selection'
      title={translations.pinning.sideTitle}
    />
  );
};
