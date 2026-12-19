import { ChoiceModal } from '#ui/components/ChoiceModal';
import { ORDER_CONFLICT_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useLabels } from '#ui/hooks/useLabels.hook';
import { withOptionLabels } from '#ui/utils/withOptionLabels.util';

import {
  useAcceptOrderConflict,
  useCancelOrderConflict,
} from '../ColumnOrderSectionContext/actions';
import { useGetOrderConflict } from '../ColumnOrderSectionContext/selectors';

export const OrderConflictModal = () => {
  const labels = useLabels();
  const { description, isOpen } = useGetOrderConflict();
  const acceptOrderConflict = useAcceptOrderConflict();
  const cancelOrderConflict = useCancelOrderConflict();

  return (
    <ChoiceModal
      defaultValue='remove-conflicting-pins'
      description={description}
      isOpen={isOpen}
      onAccept={acceptOrderConflict}
      onCancel={cancelOrderConflict}
      options={withOptionLabels({
        labels: labels.orderConflictOptions,
        options: ORDER_CONFLICT_OPTIONS,
      })}
      radioName='sort-order-conflict-resolution'
      title={labels.pinning.orderConflictTitle}
    />
  );
};
