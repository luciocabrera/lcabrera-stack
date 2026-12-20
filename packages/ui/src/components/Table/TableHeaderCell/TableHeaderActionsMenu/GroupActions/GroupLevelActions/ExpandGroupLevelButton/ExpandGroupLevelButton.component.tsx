import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { EXPAND_GROUP_LEVEL_COMMAND } from '#ui/components/Table/commands';
import { useTableGroupLevelFold } from '#ui/components/Table/hooks';
import { tableActionsPopoverStyles } from '#ui/components/Table/TableActionsPopover';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ExpandGroupLevelButtonProps } from './ExpandGroupLevelButton.types';

export const ExpandGroupLevelButton = ({
  columnKey,
  onClose,
}: ExpandGroupLevelButtonProps) => {
  const translations = useTranslations();
  const { isExpandLevelEnabled, setGroupLevelExpanded } =
    useTableGroupLevelFold(columnKey);
  const { icon: ExpandGroupLevelCommandIcon } = EXPAND_GROUP_LEVEL_COMMAND;

  const handleExpandLevel = () => {
    setGroupLevelExpanded({ columnKey, isExpanded: true });
    onClose();
  };

  return (
    <Button
      customStylex={tableActionsPopoverStyles.menuItem}
      icon={
        <span {...stylex.props(tableActionsPopoverStyles.menuIcon)}>
          <ExpandGroupLevelCommandIcon size={16} />
        </span>
      }
      isDisabled={!isExpandLevelEnabled}
      onClick={handleExpandLevel}
      orientation='horizontal'
      size='mini'
      variant='ghost'
    >
      {translations.commands.expandGroupLevel}
    </Button>
  );
};
