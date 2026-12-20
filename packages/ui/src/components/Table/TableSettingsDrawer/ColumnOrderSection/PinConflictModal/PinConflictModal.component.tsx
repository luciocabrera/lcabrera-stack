import { ChoiceModal } from '#ui/components/ChoiceModal';
import { PIN_CONFLICT_OPTIONS } from '#ui/constants/pinningPreferences.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';
import { withOptionTranslations } from '#ui/utils/withOptionTranslations.util';

import {
  useAcceptPinConflict,
  useCancelPinConflict,
} from '../ColumnOrderSectionContext/actions';
import { useGetConflictModal } from '../ColumnOrderSectionContext/selectors';

export const PinConflictModal = () => {
  const translations = useTranslations();
  const { columnLabel, isOpen, side } = useGetConflictModal();
  const acceptPinConflict = useAcceptPinConflict();
  const cancelPinConflict = useCancelPinConflict();

  const options = withOptionTranslations({
    options: PIN_CONFLICT_OPTIONS,
    translations: {
      ...translations.pinConflictOptions,
      'move-column': {
        ...translations.pinConflictOptions['move-column'],
        label: translations.pinning.moveNextTo(side),
      },
    },
  });

  return (
    <ChoiceModal
      defaultValue='move-column'
      description={translations.pinning.pinConflictPrompt({
        column: columnLabel,
        side,
      })}
      isOpen={isOpen}
      onAccept={acceptPinConflict}
      onCancel={cancelPinConflict}
      options={options}
      radioName='pin-conflict-resolution'
      title={translations.pinning.pinConflictTitle}
    />
  );
};
