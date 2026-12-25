import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { LockIcon } from '#ui/components/Icons';
import { ToggleSwitch } from '#ui/components/ToggleSwitch';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ColumnOrderItemContentProps } from './ColumnOrderItemContent.types';

import {
  useToggleColumnPin,
  useToggleColumnVisibility,
} from '../../ColumnOrderSectionContext/actions';
import { styles } from './ColumnOrderItemContent.stylex';

export const ColumnOrderItemContent = ({
  columnKey,
  isBusy = false,
  isGroupKey,
  isPinned,
  isStatic,
  isVisible,
  label,
}: ColumnOrderItemContentProps) => {
  const translations = useTranslations();
  const toggleColumnPin = useToggleColumnPin();
  const toggleColumnVisibility = useToggleColumnVisibility();
  const labelId = useId();
  const pinLabelId = useId();
  const showLabelId = useId();

  const handlePinChange = (isChecked: boolean) => {
    toggleColumnPin({ columnKey, isPinning: isChecked });
  };

  const handleVisibilityChange = (isChecked: boolean) => {
    toggleColumnVisibility({ columnKey, isVisible: isChecked });
  };

  const isLocked = isGroupKey || isStatic;

  return (
    <div {...stylex.props(styles.columnItem)}>
      {Boolean(isLocked) && <LockIcon size={14} />}
      <span {...stylex.props(styles.columnLabel)} id={labelId} title={label}>
        {label}
      </span>
      <ToggleSwitch
        aria-labelledby={`${pinLabelId} ${labelId}`}
        isBusy={isBusy}
        isChecked={isPinned}
        isDisabled={isLocked}
        label={translations.tableSettings.pinColumn}
        labelId={pinLabelId}
        onChange={handlePinChange}
      />
      <ToggleSwitch
        aria-labelledby={`${showLabelId} ${labelId}`}
        isBusy={isBusy}
        isChecked={isVisible}
        isDisabled={isLocked}
        label={translations.tableSettings.showColumn}
        labelId={showLabelId}
        onChange={handleVisibilityChange}
      />
    </div>
  );
};
