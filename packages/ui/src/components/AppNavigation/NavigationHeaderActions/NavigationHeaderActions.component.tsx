import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from '#ui/components/Icons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { NavigationHeaderActionsProps } from './NavigationHeaderActions.types';

import { headerActionsStyles } from './NavigationHeaderActions.stylex';

export const NavigationHeaderActions = ({
  controlButtonSize,
  controlIconSize,
  controlTooltipPlacement,
  isCollapsed,
  isExpanded,
  onToggleExpanded,
}: NavigationHeaderActionsProps) => {
  const { navigation } = useTranslations();
  const expandButtonLabel = isExpanded
    ? navigation.collapse
    : navigation.expand;

  return (
    <div
      {...stylex.props(
        headerActionsStyles.actions,
        isCollapsed && headerActionsStyles.actionsCollapsed,
      )}
    >
      <Button
        aria-label={expandButtonLabel}
        icon={
          isExpanded ? (
            <PanelLeftCloseIcon size={controlIconSize} />
          ) : (
            <PanelLeftOpenIcon size={controlIconSize} />
          )
        }
        isIconOnly
        onClick={onToggleExpanded}
        size={controlButtonSize}
        title={expandButtonLabel}
        tooltipContent={expandButtonLabel}
        tooltipPlacement={controlTooltipPlacement}
        variant='ghost'
      />
    </div>
  );
};
