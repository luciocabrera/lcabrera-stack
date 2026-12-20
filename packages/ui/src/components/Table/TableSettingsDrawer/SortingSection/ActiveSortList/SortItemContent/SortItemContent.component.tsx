import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon, SortAscIcon, SortDescIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SortItemContentProps } from './SortItemContent.types';

import { styles } from './SortItemContent.stylex';

export const SortItemContent = ({
  isBusy,
  item,
  onRemove,
  onToggleDirection,
}: SortItemContentProps) => {
  const translations = useTranslations();
  const handleRemove = () => {
    onRemove(item.columnKey);
  };
  const handleToggleDirection = () => {
    onToggleDirection(item.columnKey);
  };
  return (
    <div {...stylex.props(styles.sortItem)}>
      <span {...stylex.props(styles.sortItemLabel)} title={item.label}>
        {item.label}
      </span>
      <div {...stylex.props(styles.sortItemControls)}>
        <Button
          aria-label={translations.tableSettings.sortBy({
            column: item.label,
            direction: item.direction ?? 'desc',
          })}
          icon={
            item.direction === 'asc' ? (
              <SortAscIcon size={ICON_SIZE_MD} />
            ) : (
              <SortDescIcon size={ICON_SIZE_MD} />
            )
          }
          isBusy={isBusy}
          onClick={handleToggleDirection}
          size='mini'
          tooltipContent={translations.tableSettings.sortBy({
            column: item.label,
            direction: item.direction ?? 'desc',
          })}
          variant='ghost'
        />
        <Button
          aria-label={translations.tableSettings.removeSort(item.label)}
          icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
          isBusy={isBusy}
          onClick={handleRemove}
          size='mini'
          tooltipContent={translations.tableSettings.removeSort(item.label)}
          variant='ghost'
        />
      </div>
    </div>
  );
};
