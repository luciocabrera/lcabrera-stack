import type { NavLinkProps, To } from 'react-router';

import { isOtherOrigin } from './isOtherOrigin.util';

type ResolveLinkMatchArgs = {
  readonly isActive: boolean | undefined;
  readonly origin: string | undefined;
  readonly prefetch: NavLinkProps['prefetch'];
  readonly to: To;
};

export const resolveLinkMatch = ({
  isActive,
  origin,
  prefetch,
  to,
}: ResolveLinkMatchArgs) =>
  isOtherOrigin({ origin, to })
    ? { isActive: false, prefetch: 'none' as const }
    : { isActive, prefetch };
