import * as stylex from '@stylexjs/stylex';

import { useNewTabHint } from '#ui/components/NewTabLink/hooks/useNewTabHint.hook';
import { NewTabHint } from '#ui/components/NewTabLink/NewTabHint/NewTabHint.component';

import type { NavLinkContentProps } from './NavLinkContent.types';

import { linkItemStyles } from '../NavLink.stylex';

export const NavLinkContent = ({
  children,
  icon,
  iconStylex,
  isBusy,
  isIconOnly,
  isInline,
  isLabelWrapped,
  labelStylex,
  opensInNewTab,
}: NavLinkContentProps) => {
  const hint = useNewTabHint();
  const hasIcon = Boolean(icon);

  return (
    <>
      {Boolean(isBusy) && (
        <span {...stylex.props(linkItemStyles.busyOverlay)}>
          <span {...stylex.props(linkItemStyles.busyWave)} />
        </span>
      )}
      {hasIcon && (
        <span
          {...stylex.props(
            isInline ? linkItemStyles.inline.icon : linkItemStyles.icon,
            iconStylex,
          )}
        >
          {icon}
        </span>
      )}
      {isLabelWrapped ? (
        <span
          {...stylex.props(
            !isInline && linkItemStyles.label,
            !isInline && hasIcon && linkItemStyles.labelCollapsible,
            isIconOnly && linkItemStyles.labelHidden,
            labelStylex,
          )}
        >
          {children}
        </span>
      ) : (
        children
      )}
      {Boolean(opensInNewTab) && <NewTabHint hint={hint} />}
    </>
  );
};
