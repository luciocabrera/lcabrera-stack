import type { To } from 'react-router';

const ABSOLUTE_URL = /^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i;

type IsOtherOriginArgs = {
  readonly origin: string | undefined;
  readonly to: To;
};

export const isOtherOrigin = ({ origin, to }: IsOtherOriginArgs) => {
  if (typeof to !== 'string' || !ABSOLUTE_URL.test(to)) return false;
  if (origin === undefined) return true;

  return URL.parse(to, origin)?.origin !== origin;
};
