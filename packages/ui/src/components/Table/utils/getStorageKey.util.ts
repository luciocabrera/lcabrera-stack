import {
  TABLE_STORAGE_KEY_PREFIX,
  TABLE_STORAGE_KEY_SEPARATOR,
} from './persistence.constants';

type GetStorageKeyArgs = {
  readonly appId?: string;
  readonly persistenceKey: string;
};

export const getStorageKey = ({ appId, persistenceKey }: GetStorageKeyArgs) =>
  appId
    ? `${TABLE_STORAGE_KEY_PREFIX}${appId}${TABLE_STORAGE_KEY_SEPARATOR}${persistenceKey}`
    : `${TABLE_STORAGE_KEY_PREFIX}${persistenceKey}`;
