import { ChoiceModal } from '#ui/components/ChoiceModal';
import { ORDER_CONFLICT_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { withOptionTranslations } from '#ui/utils/withOptionTranslations.util';

import {
  useAcceptOrderConflict,
  useCancelOrderConflict,
} from '../ColumnOrderSectionContext/actions';
import { useGetOrderConflict } from '../ColumnOrderSectionContext/selectors';

export const OrderConflictModal = () => {
  const translations = useTranslations();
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
      options={withOptionTranslations({
        options: ORDER_CONFLICT_OPTIONS,
        translations: translations.orderConflictOptions,
      })}
      radioName='sort-order-conflict-resolution'
      title={translations.pinning.orderConflictTitle}
    />
  );
};
