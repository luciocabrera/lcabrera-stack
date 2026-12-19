import { ChoiceModal } from '#ui/components/ChoiceModal';
import { PIN_CONFLICT_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useLabels } from '#ui/hooks/useLabels.hook';
import { withOptionLabels } from '#ui/utils/withOptionLabels.util';

import {
  useAcceptPinConflict,
  useCancelPinConflict,
} from '../ColumnOrderSectionContext/actions';
import { useGetConflictModal } from '../ColumnOrderSectionContext/selectors';

export const PinConflictModal = () => {
  const labels = useLabels();
  const { columnLabel, isOpen, side } = useGetConflictModal();
  const acceptPinConflict = useAcceptPinConflict();
  const cancelPinConflict = useCancelPinConflict();

  const options = withOptionLabels({
    labels: {
      ...labels.pinConflictOptions,
      'move-column': {
        ...labels.pinConflictOptions['move-column'],
        label: labels.pinning.moveNextTo(side),
      },
    },
    options: PIN_CONFLICT_OPTIONS,
  });

  return (
    <ChoiceModal
      defaultValue='move-column'
      description={labels.pinning.pinConflictPrompt({
        column: columnLabel,
        side,
      })}
      isOpen={isOpen}
      onAccept={acceptPinConflict}
      onCancel={cancelPinConflict}
      options={options}
      radioName='pin-conflict-resolution'
      title={labels.pinning.pinConflictTitle}
    />
  );
};
