import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import {
  deriveToggleCommandState,
  SORT_DESCENDING_COMMAND,
} from '#ui/components/Table/commands';
import { useSetColumnSorting } from '#ui/components/Table/contexts/TableConfig/columns/actions';
import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { tableActionsPopoverStyles } from '#ui/components/Table/TableActionsPopover';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SortDescendingButtonProps } from './SortDescendingButton.types';

export const SortDescendingButton = <TData,>({
  columnKey,
  onClose,
  sortDirection,
}: SortDescendingButtonProps<TData>) => {
  const translations = useTranslations();
  const setSorting = useSetColumnSorting<TData>();
  const column = useGetNormalizedColumn<TData>(columnKey);
  const { isSortable } = resolveColumnCapabilities(column);
  const { icon: SortDescendingCommandIcon } = SORT_DESCENDING_COMMAND;
  const { isActive, isEnabled } = deriveToggleCommandState({
    current: sortDirection,
    isDisabled: !isSortable,
    target: 'desc',
  });

  const handleDescending = () => {
    setSorting({ columnKey, direction: isActive ? undefined : 'desc' });
    onClose();
  };

  return (
    <Button
      aria-pressed={isActive}
      customStylex={tableActionsPopoverStyles.menuItem}
      icon={
        <span {...stylex.props(tableActionsPopoverStyles.menuIcon)}>
          <SortDescendingCommandIcon size={16} />
        </span>
      }
      isDisabled={!isEnabled}
      onClick={handleDescending}
      orientation='horizontal'
      size='mini'
      variant={isActive ? 'primary' : 'ghost'}
    >
      {translations.commands.sortDescending}
    </Button>
  );
};
