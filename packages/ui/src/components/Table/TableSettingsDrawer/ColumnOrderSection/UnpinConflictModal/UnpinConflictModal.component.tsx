import { ChoiceModal } from '#ui/components/ChoiceModal';
import { UNPIN_CONFLICT_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useLabels } from '#ui/hooks/useLabels.hook';
import { withOptionLabels } from '#ui/utils/withOptionLabels.util';

import {
  useAcceptUnpinConflict,
  useCancelUnpinConflict,
} from '../ColumnOrderSectionContext/actions';
import { useGetUnpinConflictModal } from '../ColumnOrderSectionContext/selectors';

export const UnpinConflictModal = () => {
  const labels = useLabels();
  const { columnLabel, isOpen, side } = useGetUnpinConflictModal();
  const acceptUnpinConflict = useAcceptUnpinConflict();
  const cancelUnpinConflict = useCancelUnpinConflict();

  return (
    <ChoiceModal
      defaultValue='unpin-beyond'
      description={labels.pinning.unpinConflictPrompt({
        column: columnLabel,
        side,
      })}
      isOpen={isOpen}
      onAccept={acceptUnpinConflict}
      onCancel={cancelUnpinConflict}
      options={withOptionLabels({
        labels: labels.unpinConflictOptions,
        options: UNPIN_CONFLICT_OPTIONS,
      })}
      radioName='unpin-conflict-resolution'
      title={labels.pinning.unpinConflictTitle}
    />
  );
};
