import type { Location, Navigator } from 'react-router';

import { use } from 'react';
import {
  UNSAFE_LocationContext,
  UNSAFE_NavigationContext,
  useInRouterContext,
} from 'react-router';

type RouterEntry =
  | { readonly location: Location; readonly navigator: Navigator }
  | { readonly location: undefined; readonly navigator: undefined };

export const useRouterEntry = (): RouterEntry => {
  const isInRouter = useInRouterContext();
  const locationContext = use(UNSAFE_LocationContext);
  const navigationContext = use(UNSAFE_NavigationContext);

  return isInRouter
    ? {
        location: locationContext.location,
        navigator: navigationContext.navigator,
      }
    : { location: undefined, navigator: undefined };
};
