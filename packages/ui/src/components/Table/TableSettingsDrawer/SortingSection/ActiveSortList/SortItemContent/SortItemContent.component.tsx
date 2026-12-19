import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon, SortAscIcon, SortDescIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { SortItemContentProps } from './SortItemContent.types';

import { styles } from './SortItemContent.stylex';

export const SortItemContent = ({
  isBusy,
  item,
  onRemove,
  onToggleDirection,
}: SortItemContentProps) => {
  const labels = useLabels();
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
          aria-label={labels.tableSettings.sortBy({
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
          tooltipContent={labels.tableSettings.sortBy({
            column: item.label,
            direction: item.direction ?? 'desc',
          })}
          variant='ghost'
        />
        <Button
          aria-label={labels.tableSettings.removeSort(item.label)}
          icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
          isBusy={isBusy}
          onClick={handleRemove}
          size='mini'
          tooltipContent={labels.tableSettings.removeSort(item.label)}
          variant='ghost'
        />
      </div>
    </div>
  );
};
