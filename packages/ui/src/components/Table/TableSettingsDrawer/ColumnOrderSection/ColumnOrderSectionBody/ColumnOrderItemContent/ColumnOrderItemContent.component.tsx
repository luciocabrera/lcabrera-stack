import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ColumnOrderItemContentProps } from './ColumnOrderItemContent.types';

import { SwitchListItem } from '../../../SwitchListItem/SwitchListItem.component';
import {
  useToggleColumnPin,
  useToggleColumnVisibility,
} from '../../ColumnOrderSectionContext/actions';

export const ColumnOrderItemContent = ({
  columnKey,
  isBusy = false,
  isGroupKey,
  isPinned,
  isStatic,
  isVisible,
  label,
}: ColumnOrderItemContentProps) => {
  const { tableSettings } = useTranslations();
  const toggleColumnPin = useToggleColumnPin();
  const toggleColumnVisibility = useToggleColumnVisibility();

  return (
    <SwitchListItem
      isBusy={isBusy}
      isLocked={isGroupKey || isStatic}
      label={label}
      switches={[
        {
          isChecked: isPinned,
          label: tableSettings.pinColumn,
          onChange: (isPinning) => {
            toggleColumnPin({ columnKey, isPinning });
          },
        },
        {
          isChecked: isVisible,
          label: tableSettings.showColumn,
          onChange: (isShowing) => {
            toggleColumnVisibility({ columnKey, isVisible: isShowing });
          },
        },
      ]}
    />
  );
};
