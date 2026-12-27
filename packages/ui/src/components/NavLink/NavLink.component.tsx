import type { NavLinkRenderProps } from 'react-router';

import { Link as RouterLink, NavLink as RouterNavLink } from 'react-router';

import { useNewTabHint } from '#ui/components/NewTabLink/hooks/useNewTabHint.hook';
import {
  getNewTabAttributes,
  withNewTabHint,
} from '#ui/components/NewTabLink/utils';
import { Tooltip } from '#ui/components/Tooltip';

import type { NavLinkProps } from './NavLink.types';

import { useCurrentOrigin } from './hooks/useCurrentOrigin.hook';
import { NavLinkContent } from './NavLinkContent/NavLinkContent.component';
import { getNavLinkClassName, resolveLinkMatch, toLinkProps } from './utils';

export const NavLink = ({
  activeStylex,
  'aria-label': ariaLabel,
  caseSensitive,
  children,
  customStylex,
  end,
  hasLabelWrapper = true,
  icon,
  iconStylex,
  isActive: requestedActive,
  isBusy = false,
  isIconOnly = false,
  labelStylex,
  opensInNewTab = false,
  orientation = 'vertical',
  prefetch: requestedPrefetch = 'intent',
  rel,
  size = 'sm',
  target,
  tooltipContent,
  tooltipPlacement = 'top',
  variant = 'outline',
  ...props
}: NavLinkProps) => {
  const origin = useCurrentOrigin();
  const { isActive: activeOverride, prefetch } = resolveLinkMatch({
    isActive: requestedActive,
    origin,
    prefetch: requestedPrefetch,
    to: props.to,
  });
  const hint = useNewTabHint();
  const isLabelWrapped = hasLabelWrapper || isIconOnly;
  const anchorAttributes = {
    ...getNewTabAttributes({ opensInNewTab, rel, target }),
    'aria-label': withNewTabHint({
      ariaLabel,
      hint,
      opensInNewTab,
    }),
  };
  const classNameFor = ({
    isActive,
    isPending,
  }: Pick<NavLinkRenderProps, 'isActive' | 'isPending'>) =>
    getNavLinkClassName({
      activeStylex,
      customStylex,
      isActive,
      isBusy,
      isCollapsible: Boolean(icon) && isLabelWrapped,
      isIconOnly,
      isPending,
      orientation,
      size,
      variant,
    });
  const content = (
    <NavLinkContent
      icon={icon}
      iconStylex={iconStylex}
      isBusy={isBusy}
      isIconOnly={isIconOnly}
      isInline={variant === 'inline'}
      isLabelWrapped={isLabelWrapped}
      labelStylex={labelStylex}
      opensInNewTab={opensInNewTab}
    >
      {children}
    </NavLinkContent>
  );
  const link =
    activeOverride === undefined ? (
      <RouterNavLink
        aria-disabled={isBusy || undefined}
        caseSensitive={caseSensitive}
        className={classNameFor}
        end={end}
        prefetch={prefetch}
        {...anchorAttributes}
        {...props}
      >
        {content}
      </RouterNavLink>
    ) : (
      <RouterLink
        aria-disabled={isBusy || undefined}
        className={classNameFor({ isActive: activeOverride, isPending: false })}
        prefetch={prefetch}
        {...anchorAttributes}
        {...toLinkProps({ isActive: activeOverride, props })}
      >
        {content}
      </RouterLink>
    );

  if (tooltipContent) {
    return (
      <Tooltip
        content={tooltipContent}
        isChildInteractive
        placement={tooltipPlacement}
      >
        {link}
      </Tooltip>
    );
  }

  return link;
};
