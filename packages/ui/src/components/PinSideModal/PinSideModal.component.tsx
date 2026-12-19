import { ChoiceModal } from '#ui/components/ChoiceModal';
import { PIN_SIDE_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useLabels } from '#ui/hooks/useLabels.hook';
import { withOptionLabels } from '#ui/utils/withOptionLabels.util';

import type { PinSideModalProps } from './PinSideModal.types';

export const PinSideModal = ({
  columnLabel,
  isOpen,
  onAccept,
  onCancel,
}: PinSideModalProps) => {
  const labels = useLabels();

  return (
    <ChoiceModal
      defaultValue='closest-edge'
      description={labels.pinning.sidePrompt(columnLabel)}
      isOpen={isOpen}
      onAccept={onAccept}
      onCancel={onCancel}
      options={withOptionLabels({
        labels: labels.pinSideOptions,
        options: PIN_SIDE_OPTIONS,
      })}
      radioName='pin-side-selection'
      title={labels.pinning.sideTitle}
    />
  );
};
