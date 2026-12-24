import {
  TABLE_COOKIE_SLICES,
  TABLE_STORAGE_KEY_PREFIX,
  TABLE_STORAGE_KEY_SEPARATOR,
} from './persistence.constants';

export const isTableStateCookieKey = (name: string) =>
  name.startsWith(TABLE_STORAGE_KEY_PREFIX) &&
  TABLE_COOKIE_SLICES.some((slice) => {
    const suffix = `${TABLE_STORAGE_KEY_SEPARATOR}${slice}`;

    return (
      name.length > TABLE_STORAGE_KEY_PREFIX.length + suffix.length &&
      name.endsWith(suffix)
    );
  });
