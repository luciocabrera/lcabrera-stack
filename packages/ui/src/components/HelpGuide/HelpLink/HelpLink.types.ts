import type { ReactNode } from 'react';

import type { NavLinkProps } from '#ui/components/NavLink';

export type HelpLinkProps<TId extends string = string> = Omit<
  NavLinkProps,
  | 'children'
  | 'isIconOnly'
  | 'opensInNewTab'
  | 'orientation'
  | 'size'
  | 'to'
  | 'variant'
> & {
  /** Defaults to the `help.link` translation. */
  readonly children?: ReactNode;
  /** The path the guide is served at; the topic id is appended as its hash. */
  readonly helpPath: string;
  /** Defaults to `true`. */
  readonly opensInNewTab?: boolean;
  readonly topic: TId;
};
