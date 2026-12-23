import type { TABLE_COOKIE_SLICES } from './persistence.constants';

import { getStorageKey } from './getStorageKey.util';
import { TABLE_STORAGE_KEY_SEPARATOR } from './persistence.constants';

type GetSliceStorageKeyArgs = {
  readonly appId?: string;
  readonly persistenceKey: string;
  readonly slice: (typeof TABLE_COOKIE_SLICES)[number];
};

export const getSliceStorageKey = ({
  appId,
  persistenceKey,
  slice,
}: GetSliceStorageKeyArgs) =>
  `${getStorageKey({ appId, persistenceKey })}${TABLE_STORAGE_KEY_SEPARATOR}${slice}`;
