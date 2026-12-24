import type { PersistedState } from './persistence.types';

import { getSliceStorageKey } from './getSliceStorageKey.util';
import { parseVersionedPayload } from './parseVersionedPayload.util';
import { PERSISTED_STATE_SLICES } from './persistence.constants';

type CollectPersistedStateSlicesArgs = {
  readonly appId?: string;
  readonly persistenceKey: string;
  readonly readRawSlice: (sliceKey: string) => null | string | undefined;
};

export const collectPersistedStateSlices = <TData = Record<string, unknown>>({
  appId,
  persistenceKey,
  readRawSlice,
}: CollectPersistedStateSlicesArgs) => {
  const result: {
    -readonly [K in keyof PersistedState<TData>]?: PersistedState<TData>[K];
  } = {};

  for (const slice of PERSISTED_STATE_SLICES) {
    const rawValue = readRawSlice(
      getSliceStorageKey({ appId, persistenceKey, slice }),
    );

    if (!rawValue) {
      continue;
    }

    const value = parseVersionedPayload({ rawValue });

    if (value === undefined) {
      continue;
    }

    result[slice] = (
      slice === 'columnVisibility' && Array.isArray(value)
        ? new Set(value as string[])
        : value
    ) as never;
  }

  return result;
};
