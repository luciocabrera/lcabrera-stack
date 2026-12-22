import type { NavLinkRenderProps } from 'react-router';

import { Link as RouterLink, NavLink as RouterNavLink } from 'react-router';

import { Tooltip } from '#ui/components/Tooltip';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { NavLinkProps } from './NavLink.types';

import { useCurrentOrigin } from './hooks/useCurrentOrigin.hook';
import { NavLinkContent } from './NavLinkContent/NavLinkContent.component';
import {
  getNavLinkClassName,
  getNewTabAttributes,
  resolveLinkMatch,
  toLinkProps,
  withNewTabHint,
} from './utils';

export const NavLink = ({
  'aria-label': ariaLabel,
  caseSensitive,
  children,
  customStylex,
  end,
  icon,
  isActive: requestedActive,
  isBusy = false,
  isIconOnly = false,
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
  const { navigation } = useTranslations();
  const anchorAttributes = {
    ...getNewTabAttributes({ opensInNewTab, rel, target }),
    'aria-label': withNewTabHint({
      ariaLabel,
      hint: navigation.opensInNewTab,
      opensInNewTab,
    }),
  };
  const classNameFor = ({
    isActive,
    isPending,
  }: Pick<NavLinkRenderProps, 'isActive' | 'isPending'>) =>
    getNavLinkClassName({
      customStylex,
      isActive,
      isBusy,
      isIconOnly,
      isPending,
      orientation,
      size,
      variant,
    });
  const content = (
    <NavLinkContent
      icon={icon}
      isBusy={isBusy}
      isIconOnly={isIconOnly}
      isInline={variant === 'inline'}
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
      <Tooltip content={tooltipContent} placement={tooltipPlacement}>
        {link}
      </Tooltip>
    );
  }

  return link;
};
