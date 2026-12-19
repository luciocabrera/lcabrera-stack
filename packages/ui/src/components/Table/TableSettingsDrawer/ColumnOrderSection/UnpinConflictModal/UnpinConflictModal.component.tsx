import { ChoiceModal } from '#ui/components/ChoiceModal';
import { UNPIN_CONFLICT_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { withOptionTranslations } from '#ui/utils/withOptionTranslations.util';

import {
  useAcceptUnpinConflict,
  useCancelUnpinConflict,
} from '../ColumnOrderSectionContext/actions';
import { useGetUnpinConflictModal } from '../ColumnOrderSectionContext/selectors';

export const UnpinConflictModal = () => {
  const translations = useTranslations();
  const { columnLabel, isOpen, side } = useGetUnpinConflictModal();
  const acceptUnpinConflict = useAcceptUnpinConflict();
  const cancelUnpinConflict = useCancelUnpinConflict();

  return (
    <ChoiceModal
      defaultValue='unpin-beyond'
      description={translations.pinning.unpinConflictPrompt({
        column: columnLabel,
        side,
      })}
      isOpen={isOpen}
      onAccept={acceptUnpinConflict}
      onCancel={cancelUnpinConflict}
      options={withOptionTranslations({
        options: UNPIN_CONFLICT_OPTIONS,
        translations: translations.unpinConflictOptions,
      })}
      radioName='unpin-conflict-resolution'
      title={translations.pinning.unpinConflictTitle}
    />
  );
};
