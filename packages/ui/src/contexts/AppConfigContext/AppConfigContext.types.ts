import type { ReactNode } from 'react';

import type { NavbarItemConfig } from '#ui/components/Navbar/Navbar.types';

export type AppConfigContextValue = AppContentSlots & {
  readonly getNavigationItems: GetNavigationItems;
  readonly isAuthEnabled: boolean;
  readonly logoutRoute: string;
};

export type AppConfigProviderProps = AppContentSlots & {
  readonly children: ReactNode;
  readonly getNavigationItems: GetNavigationItems;
  readonly isAuthEnabled?: boolean;
  readonly logoutRoute?: string;
};

export type AppContentSlots = {
  readonly afterContent?: ReactNode;
  readonly beforeContent?: ReactNode;
  readonly navigationFooter?: ReactNode;
};

export type GetNavigationItems = (
  iconSize: number,
) => readonly NavbarItemConfig[];
