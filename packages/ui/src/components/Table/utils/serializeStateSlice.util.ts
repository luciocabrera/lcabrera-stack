import type { TablePersistenceConfig } from '../Table.types';

import { getSliceStorageKey } from './getSliceStorageKey.util';
import { PERSISTENCE_VERSION } from './persistence.constants';

type SerializeStateSliceArgs = {
  readonly appId?: string;
  readonly persistenceKey: string;
  readonly slice: keyof TablePersistenceConfig;
  readonly value: unknown;
};

export const serializeStateSlice = ({
  appId,
  persistenceKey,
  slice,
  value,
}: SerializeStateSliceArgs) => {
  const key = getSliceStorageKey({ appId, persistenceKey, slice });

  const serializableValue =
    slice === 'columnVisibility' && value instanceof Set ? [...value] : value;

  const serializedValue = JSON.stringify({
    value: serializableValue,
    version: PERSISTENCE_VERSION,
  });

  return { key, value: serializedValue };
};
