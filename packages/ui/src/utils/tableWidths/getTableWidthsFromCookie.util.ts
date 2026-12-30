import { getAppScopedCookieKey } from '#ui/utils/storage';
import { parseCookies } from '#ui/utils/storage/parseCookies.util';

import { parseTableWidths } from './parseTableWidths.util';
import { TABLE_WIDTHS_COOKIE_KEY } from './tableWidths.constants';

type GetTableWidthsFromCookieArgs = {
  readonly appId?: string;
  readonly cookieHeader?: string;
};

export const getTableWidthsFromCookie = ({
  appId,
  cookieHeader = '',
}: GetTableWidthsFromCookieArgs) =>
  parseTableWidths(
    parseCookies(cookieHeader)[
      getAppScopedCookieKey({ appId, key: TABLE_WIDTHS_COOKIE_KEY })
    ],
  );
