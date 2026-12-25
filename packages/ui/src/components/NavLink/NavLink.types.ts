import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import type { NavLinkProps as RouterNavLinkProps } from 'react-router';

import type {
  DesignSystemColor,
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

export type NavLinkProps = Omit<RouterNavLinkProps, 'children' | 'color'> &
  (
    | {
        /** An inline link's text is its accessible name, so it cannot be icon-only. */
        readonly isIconOnly?: false;
        readonly variant: 'inline';
      }
    | {
        readonly isIconOnly?: boolean;
        readonly variant?: DesignSystemColor;
      }
  ) & {
    /** Applied after `customStylex` while the link is active. */
    readonly activeStylex?: StyleXStyles;
    readonly children: ReactNode;
    readonly customStylex?: StyleXStyles;
    /** Defaults to `true`. With `false`, the children render without the label, with no ellipsis and no collapse to the icon: in the boxed variants they are the link's own flex items, spaced by its `gap`, and in the `inline` variant, which has no `gap`, they flow with the surrounding text. An icon-only link keeps the label. */
    readonly hasLabelWrapper?: boolean;
    readonly icon?: ReactNode;
    /** Applied last to the box around `icon`. */
    readonly iconStylex?: StyleXStyles;
    /** Replaces the router's pathname match for `aria-current` and the active style, and turns off the pending style; unset, the router decides. An absolute URL on another origin is never active and is never prefetched, whatever this or `prefetch` says. */
    readonly isActive?: boolean;
    readonly isBusy?: boolean;
    /** Applied last to the label that wraps the children. */
    readonly labelStylex?: StyleXStyles;
    /** Sets `target="_blank"` unless given and `rel="noopener noreferrer"` plus any `rel` given, and appends the `navigation.opensInNewTab` text after a space and in parentheses, visually hidden or after an `aria-label`. */
    readonly opensInNewTab?: boolean;
    /** Ignored by the `inline` variant, which flows with the surrounding text. */
    readonly orientation?: DesignSystemOrientation;
    /** Ignored by the `inline` variant, which takes the surrounding font size. */
    readonly size?: DesignSystemSize;
    readonly tooltipContent?: ReactNode;
    readonly tooltipPlacement?: 'bottom' | 'left' | 'right' | 'top';
  };

export type NavLinkVariant = NonNullable<NavLinkProps['variant']>;
