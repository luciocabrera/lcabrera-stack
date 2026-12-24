import { APP_SCOPE_SEPARATOR } from './storage.constants';

type IsAppScopedCookieKeyArgs = {
  readonly key: string;
  readonly name: string;
};

export const isAppScopedCookieKey = ({
  key,
  name,
}: IsAppScopedCookieKeyArgs) => {
  const suffix = `${APP_SCOPE_SEPARATOR}${key}`;

  return name === key || (name !== suffix && name.endsWith(suffix));
};
