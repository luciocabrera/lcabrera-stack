import { buildCookieString } from '#ui/utils/storage/buildCookieString.util';

type BuildSetCookieHeadersArgs = {
  readonly entries: readonly CookiePair[];
  readonly expiresAt: Date;
  readonly secure?: boolean;
};

type CookiePair = {
  readonly key: string;
  readonly value: string;
};

export const buildSetCookieHeaders = ({
  entries,
  expiresAt,
  secure = false,
}: BuildSetCookieHeadersArgs) =>
  entries
    .filter(({ key }) => key !== '')
    .reduce((headers, { key, value }) => {
      headers.append(
        'Set-Cookie',
        buildCookieString({
          expiresAt: value === '' ? new Date(0) : expiresAt,
          key,
          secure,
          value,
        }),
      );
      return headers;
    }, new Headers());
