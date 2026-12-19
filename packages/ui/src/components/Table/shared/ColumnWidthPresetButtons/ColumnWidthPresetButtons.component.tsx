import { Button } from '#ui/components/Button';
import { MaximizeIcon, MinimizeIcon, RefreshIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ColumnWidthPresetButtonsProps } from './ColumnWidthPresetButtons.types';

export const ColumnWidthPresetButtons = ({
  defaultLabel,
  isBusy = false,
  isMaxDisabled = false,
  isMinDisabled = false,
  maxLabel,
  minLabel,
  onToggleDefault,
  onToggleMax,
  onToggleMin,
  selectedPreset,
}: ColumnWidthPresetButtonsProps) => {
  const translations = useTranslations();

  return (
    <>
      <Button
        disabled={isMinDisabled}
        icon={<MinimizeIcon size={ICON_SIZE_MD} />}
        isBusy={isBusy}
        onClick={onToggleMin}
        size='sm'
        variant={selectedPreset === 'min' ? 'primary' : 'outline'}
      >
        {minLabel ?? translations.columnSettings.widthToMin}
      </Button>
      <Button
        disabled={isMaxDisabled}
        icon={<MaximizeIcon size={ICON_SIZE_MD} />}
        isBusy={isBusy}
        onClick={onToggleMax}
        size='sm'
        variant={selectedPreset === 'max' ? 'primary' : 'outline'}
      >
        {maxLabel ?? translations.columnSettings.widthToMax}
      </Button>
      <Button
        icon={<RefreshIcon size={ICON_SIZE_MD} />}
        isBusy={isBusy}
        onClick={onToggleDefault}
        size='sm'
        variant={selectedPreset === 'default' ? 'primary' : 'outline'}
      >
        {defaultLabel ?? translations.columnSettings.widthReset}
      </Button>
    </>
  );
};
