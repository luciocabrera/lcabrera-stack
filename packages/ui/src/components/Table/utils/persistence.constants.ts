import type { TablePersistenceConfig } from '../Table.types';

export const PERSISTENCE_VERSION = 1;

export const UI_FLAGS_COOKIE_KEY_SUFFIX = 'uiFlags';

export const TABLE_STORAGE_KEY_PREFIX = 'table-state-';

export const TABLE_STORAGE_KEY_SEPARATOR = '-';

export const PERSISTED_STATE_SLICES = [
  'sorting',
  'columnFilters',
  'columnOrder',
  'columnPinning',
  'columnSizing',
  'columnVisibility',
] as const satisfies readonly (keyof TablePersistenceConfig)[];

export const TABLE_COOKIE_SLICES = [
  ...PERSISTED_STATE_SLICES,
  UI_FLAGS_COOKIE_KEY_SUFFIX,
] as const;
