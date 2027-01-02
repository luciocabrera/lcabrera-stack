import { getAppScopedCookieKey, readFromCookie } from '#ui/utils/storage';

import { parseTableWidths } from './parseTableWidths.util';
import { TABLE_WIDTHS_COOKIE_KEY } from './tableWidths.constants';

type GetTableWidthsFromCookieArgs = {
  readonly appId?: string;
  readonly cookieHeader?: string;
};

export const getTableWidthsFromCookie = ({
  appId,
  cookieHeader,
}: GetTableWidthsFromCookieArgs) =>
  parseTableWidths(
    readFromCookie({
      cookieString: cookieHeader,
      key: getAppScopedCookieKey({ appId, key: TABLE_WIDTHS_COOKIE_KEY }),
    }),
  );
