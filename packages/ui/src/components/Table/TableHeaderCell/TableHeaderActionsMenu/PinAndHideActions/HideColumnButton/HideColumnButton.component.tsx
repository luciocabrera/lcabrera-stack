import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { EyeOffIcon } from '#ui/components/Icons';
import { useSetColumnVisibility } from '#ui/components/Table/contexts/TableConfig/columns/actions';
import { tableActionsPopoverStyles } from '#ui/components/Table/TableActionsPopover';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { HideColumnButtonProps } from './HideColumnButton.types';

export const HideColumnButton = <TData,>({
  columnKey,
  layoutLock,
  onClose,
}: HideColumnButtonProps<TData>) => {
  const labels = useLabels();
  const setColumnVisibility = useSetColumnVisibility<TData>();
  const isGroupKey = layoutLock === 'group-key';

  const handleHideColumn = () => {
    setColumnVisibility({ columnKey, isVisible: false });
    onClose();
  };

  return (
    <Button
      customStylex={tableActionsPopoverStyles.menuItem}
      icon={
        <span {...stylex.props(tableActionsPopoverStyles.menuIcon)}>
          <EyeOffIcon size={16} />
        </span>
      }
      isDisabled={isGroupKey}
      {...(isGroupKey && {
        title: labels.table.cannotHide(labels.columnLayoutLocks['group-key']),
      })}
      onClick={handleHideColumn}
      orientation='horizontal'
      size='mini'
      variant='ghost'
    >
      {labels.commands.hideColumn}
    </Button>
  );
};
