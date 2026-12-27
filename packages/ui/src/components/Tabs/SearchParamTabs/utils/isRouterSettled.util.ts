import type { Navigation } from 'react-router';

import { isReloadPending } from './isReloadPending.util';

type IsRouterSettledArgs = Parameters<typeof isReloadPending>[0] & {
  readonly navigation: Pick<Navigation, 'state'>;
};

export const isRouterSettled = (state: IsRouterSettledArgs) =>
  state.navigation.state === 'idle' && !isReloadPending(state);
