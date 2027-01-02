import { isObject } from '@lcabrera/utils/guards/is-object.util';
import { safeJsonParse } from '@lcabrera/utils/json/safe-json-parse.util';

import { isTableStateCookieKey } from '#ui/components/Table/utils/isTableStateCookieKey.util';
import { PERSISTENCE_VERSION } from '#ui/components/Table/utils/persistence.constants';
import { MAX_COOKIE_ENTRY_VALUE_LENGTH } from '#ui/constants/globalSettings.constants';
import {
  GLOBAL_SETTINGS_COOKIE_KEY,
  GLOBAL_SETTINGS_COOKIE_VERSION,
} from '#ui/utils/globalSettings/globalSettings.constants';
import { LANGUAGE_COOKIE_NAME } from '#ui/utils/language/language.constants';
import { isAppScopedCookieKey } from '#ui/utils/storage/isAppScopedCookieKey.util';
import { parseTableWidths } from '#ui/utils/tableWidths/parseTableWidths.util';
import { TABLE_WIDTHS_COOKIE_KEY } from '#ui/utils/tableWidths/tableWidths.constants';
import {
  THEME_COOKIE_NAME,
  THEME_MODES,
} from '#ui/utils/theme/theme.constants';

import type { PersistCookieEntry } from './routing.types';

type CookieWrite = {
  readonly isNamedTheme: boolean;
  readonly key: string;
  readonly value: string;
};

type IsVersionedPayloadArgs = {
  readonly value: string;
  readonly version: number;
};

type PackageCookie = {
  readonly isName: (name: string) => boolean;
  readonly isValue: (write: Omit<CookieWrite, 'key'>) => boolean;
};

const THEME_VALUES: ReadonlySet<string> = new Set(THEME_MODES);

const PRINTABLE_ASCII = /^[!-~]+$/u;

const COOKIE_NAME_SEPARATORS = /[",;=\\]/u;

const isCookieName = (name: string) =>
  PRINTABLE_ASCII.test(name) && !COOKIE_NAME_SEPARATORS.test(name);

const isWithinLimit = (field: string) =>
  field.length <= MAX_COOKIE_ENTRY_VALUE_LENGTH;

const isVersionedPayload = ({ value, version }: IsVersionedPayloadArgs) => {
  const payload = safeJsonParse(value);

  return isObject(payload) && payload.version === version;
};

const PACKAGE_COOKIES: readonly PackageCookie[] = [
  {
    isName: (name) => isAppScopedCookieKey({ key: THEME_COOKIE_NAME, name }),
    isValue: ({ isNamedTheme, value }) =>
      isNamedTheme || THEME_VALUES.has(value),
  },
  {
    isName: (name) => isAppScopedCookieKey({ key: LANGUAGE_COOKIE_NAME, name }),
    isValue: () => true,
  },
  {
    isName: (name) =>
      isAppScopedCookieKey({ key: GLOBAL_SETTINGS_COOKIE_KEY, name }),
    isValue: ({ value }) =>
      isVersionedPayload({ value, version: GLOBAL_SETTINGS_COOKIE_VERSION }),
  },
  {
    isName: (name) =>
      isAppScopedCookieKey({ key: TABLE_WIDTHS_COOKIE_KEY, name }),
    isValue: ({ value }) => parseTableWidths(value) !== undefined,
  },
  {
    isName: isTableStateCookieKey,
    isValue: ({ value }) =>
      isVersionedPayload({ value, version: PERSISTENCE_VERSION }),
  },
];

const isPackageCookieWrite = ({ isNamedTheme, key, value }: CookieWrite) =>
  isCookieName(key) &&
  PACKAGE_COOKIES.some(
    ({ isName, isValue }) =>
      isName(key) && (value === '' || isValue({ isNamedTheme, value })),
  );

export const isPersistableCookieEntry = ({
  isNamedTheme = false,
  key = '',
  searchParamKey,
  searchParamValue,
  value = '',
}: PersistCookieEntry) =>
  [key, value, searchParamKey, searchParamValue].every((field) =>
    isWithinLimit(field),
  ) &&
  (key === '' || isPackageCookieWrite({ isNamedTheme, key, value }));
