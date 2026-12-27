import type { DataRouter, Location } from 'react-router';

import { NavigationType } from 'react-router';

type IsNewRedirectArgs = Pick<DataRouter['state'], 'historyAction'> & {
  readonly location: Pick<Location<null | RedirectState | undefined>, 'state'>;
  readonly startLocation: Pick<Location<unknown>, 'state'>;
};

type RedirectState = {
  readonly _isRedirect?: boolean;
};

export const isNewRedirect = ({
  historyAction,
  location,
  startLocation,
}: IsNewRedirectArgs) =>
  historyAction !== NavigationType.Pop &&
  location.state !== startLocation.state &&
  location.state?._isRedirect === true;
