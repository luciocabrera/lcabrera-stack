import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { COLLAPSE_GROUP_LEVEL_COMMAND } from '#ui/components/Table/commands';
import { useTableGroupLevelFold } from '#ui/components/Table/hooks';
import { tableActionsPopoverStyles } from '#ui/components/Table/TableActionsPopover';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { CollapseGroupLevelButtonProps } from './CollapseGroupLevelButton.types';

export const CollapseGroupLevelButton = ({
  columnKey,
  onClose,
}: CollapseGroupLevelButtonProps) => {
  const translations = useTranslations();
  const { isCollapseLevelEnabled, setGroupLevelExpanded } =
    useTableGroupLevelFold(columnKey);
  const { icon: CollapseGroupLevelCommandIcon } = COLLAPSE_GROUP_LEVEL_COMMAND;

  const handleCollapseLevel = () => {
    setGroupLevelExpanded({ columnKey, isExpanded: false });
    onClose();
  };

  return (
    <Button
      customStylex={tableActionsPopoverStyles.menuItem}
      icon={
        <span {...stylex.props(tableActionsPopoverStyles.menuIcon)}>
          <CollapseGroupLevelCommandIcon size={16} />
        </span>
      }
      isDisabled={!isCollapseLevelEnabled}
      onClick={handleCollapseLevel}
      orientation='horizontal'
      size='mini'
      variant='ghost'
    >
      {translations.commands.collapseGroupLevel}
    </Button>
  );
};
