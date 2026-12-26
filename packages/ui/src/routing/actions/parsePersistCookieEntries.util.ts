import { isObject } from '@lcabrera/utils/guards/is-object.util';
import { safeJsonParse } from '@lcabrera/utils/json/safe-json-parse.util';

import type { PersistCookieEntry } from './routing.types';

const isOptionalBoolean = (value: unknown) =>
  value === undefined || typeof value === 'boolean';

const isOptionalString = (value: unknown) =>
  value === undefined || typeof value === 'string';

const isPersistCookieEntry = (entry: unknown): entry is PersistCookieEntry =>
  isObject(entry) &&
  isOptionalBoolean(entry.isNamedTheme) &&
  isOptionalString(entry.key) &&
  isOptionalString(entry.value) &&
  typeof entry.searchParamKey === 'string' &&
  typeof entry.searchParamValue === 'string';

export const parsePersistCookieEntries = (raw: string) => {
  const parsed = safeJsonParse(raw);

  return Array.isArray(parsed) && parsed.every(isPersistCookieEntry)
    ? parsed
    : undefined;
};
