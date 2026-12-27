import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { DataRouter } from 'react-router';

export type HoldTabArgs = {
  readonly dataRouter: DataRouter;
  readonly tabKey: string;
};

export type SearchParamTabsProps = TabsSharedProps & {
  readonly searchParam: string;
};

export type TabItem = {
  readonly children: ReactNode;
  /** Defaults to `true`; `false` drops the body's horizontal inset for this tab. */
  readonly hasPadding?: boolean;
  readonly header: ReactNode;
  readonly key: string;
};

export type TabsBaseProps = TabsSharedProps & {
  readonly selectedTab?: string;
};

export type TabsProps = TabsSharedProps &
  (
    | {
        /** Keeps the open tab in this URL search parameter, by its `key`; needs a router. */
        readonly searchParam?: string;
        readonly selectedTab?: never;
      }
    | {
        readonly searchParam?: never;
        readonly selectedTab?: string;
      }
  );

type TabsSharedProps = ComponentPropsWithoutRef<'div'> & {
  readonly defaultSelectedTab?: string;
  readonly isBusy?: boolean;
  /** Names the tab strip, "Sections" without it; pass it when a page paints more than one. */
  readonly label?: string;
  readonly onSelectTab?: (tabKey: string) => void;
  /** Defaults to `true`: fills the parent, and a taller panel scrolls inside. `false` is as tall as the open panel, with no scroll area. */
  readonly shouldFillHeight?: boolean;
  readonly tabs: readonly TabItem[];
};
