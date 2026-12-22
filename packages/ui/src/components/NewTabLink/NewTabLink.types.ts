import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentProps, ReactNode } from 'react';

export type NewTabLinkProps = Omit<
  ComponentProps<'a'>,
  'children' | 'className' | 'rel' | 'style' | 'target'
> & {
  readonly children: ReactNode;
  readonly customStylex?: StyleXStyles;
  /** Replaces the `navigation.opensInNewTab` translation, which falls back to its English default when no `TranslationsProvider` is mounted; rendered after a space and in parentheses, which a hint that already has them does not get twice. */
  readonly hint?: string;
  readonly href: string;
  /** Extra `rel` values, added to `noopener noreferrer`. */
  readonly rel?: string;
  /** Replaces the visually hidden hint after the children, given the resolved hint text; unset, the hint is visually hidden. */
  readonly renderHint?: (hint: string) => ReactNode;
};
