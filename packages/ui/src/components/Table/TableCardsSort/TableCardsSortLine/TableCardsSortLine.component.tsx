import type { ChangeEvent } from 'react';

import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon, RestoreIcon } from '#ui/components/Icons';
import { Select } from '#ui/components/Select';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableCardsSortLineProps } from './TableCardsSortLine.types';

import {
  SORT_ASCENDING_COMMAND,
  SORT_DESCENDING_COMMAND,
} from '../../commands/sorting/sortingCommands';
import { useSetColumnSorting } from '../../contexts/TableConfig/columns/actions';
import { useGetColumnsSorting } from '../../contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { styles } from './TableCardsSortLine.stylex';

export const TableCardsSortLine = ({
  canClear,
  columnKey,
  direction,
  isFirst,
  onClear,
  onPickNone,
  options,
  restoreText,
  returnsToStart,
}: TableCardsSortLineProps) => {
  const { commands, table } = useTranslations();
  const sorting = useGetColumnsSorting();
  const setSorting = useSetColumnSorting<Record<string, unknown>>();

  const isDescending = direction === 'desc';
  const { icon: DirectionIcon } = isDescending
    ? SORT_DESCENDING_COMMAND
    : SORT_ASCENDING_COMMAND;
  const directionText = isDescending
    ? commands.sortDescending
    : commands.sortAscending;
  const label =
    options.find(({ value }) => value === columnKey)?.label ?? columnKey;
  const clearText = restoreText === '' ? table.removeSort(label) : restoreText;
  const ClearIcon = returnsToStart ? RestoreIcon : MenuCloseIcon;

  const handleColumnChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    if (target.value === '') {
      onPickNone();

      return;
    }

    setSorting({
      columnKey: target.value,
      direction:
        sorting.find((sort) => sort.columnKey === target.value)?.direction ??
        'asc',
      isSilent: true,
      replacesColumnKey: columnKey,
    });
  };

  const handleDirectionClick = () => {
    setSorting({
      columnKey,
      direction: isDescending ? 'asc' : 'desc',
      isSilent: true,
    });
  };

  return (
    <div {...stylex.props(styles.line)}>
      <div {...stylex.props(styles.column)}>
        <Select
          customStylex={styles.list}
          label={isFirst ? table.sortBy : table.sortThenBy}
          onChange={handleColumnChange}
          options={options}
          value={columnKey}
        />
      </div>
      <Button
        aria-label={
          isFirst
            ? table.sortDirection(directionText)
            : table.sortDirectionOf({ column: label, direction: directionText })
        }
        customStylex={isFirst ? styles.direction : styles.directionIcon}
        icon={<DirectionIcon size={16} />}
        isDisabled={columnKey === ''}
        isIconOnly={!isFirst}
        onClick={handleDirectionClick}
        orientation='horizontal'
      >
        {directionText}
      </Button>
      <Button
        aria-label={clearText}
        customStylex={styles.remove}
        icon={<ClearIcon size={ICON_SIZE_MD} />}
        isDisabled={!canClear}
        isIconOnly
        onClick={onClear}
        title={clearText}
      />
    </div>
  );
};
