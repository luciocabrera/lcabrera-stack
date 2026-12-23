import * as stylex from '@stylexjs/stylex';

import { useNewTabHint } from '#ui/components/NewTabLink/hooks/useNewTabHint.hook';
import { NewTabHint } from '#ui/components/NewTabLink/NewTabHint/NewTabHint.component';

import type { NavLinkContentProps } from './NavLinkContent.types';

import { linkItemStyles } from '../NavLink.stylex';

export const NavLinkContent = ({
  children,
  icon,
  isBusy,
  isIconOnly,
  isInline,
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
          )}
        >
          {icon}
        </span>
      )}
      <span
        {...stylex.props(
          !isInline && linkItemStyles.label,
          !isInline && hasIcon && linkItemStyles.labelCollapsible,
          isIconOnly && linkItemStyles.labelHidden,
        )}
      >
        {children}
      </span>
      {Boolean(opensInNewTab) && <NewTabHint hint={hint} />}
    </>
  );
};
