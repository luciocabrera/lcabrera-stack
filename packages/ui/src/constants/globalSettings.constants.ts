import type {
  GlobalNavigationCollapsedPreference,
  GlobalNavigationSizePreference,
} from '#ui/types/globalSettings.types';

export const NAVIGATION_SIZE_PREFERENCE_OPTIONS: readonly {
  readonly value: GlobalNavigationSizePreference;
}[] = [
  { value: 'compact' },
  { value: 'small' },
  { value: 'medium' },
  { value: 'large' },
];

export const NAVIGATION_COLLAPSED_PREFERENCE_OPTIONS: readonly {
  readonly value: GlobalNavigationCollapsedPreference;
}[] = [{ value: 'expanded' }, { value: 'collapsed' }];

export const PERSIST_COOKIE_ACTION = '/_action/persist-cookie';
export const PERSIST_COOKIE_REPLACE_FIELD = 'replace';
export const PERSIST_COOKIE_REVALIDATE_FIELD = 'revalidate';
export const PERSIST_COLUMN_SIZING_FETCHER_KEY = 'persist-column-sizing';
export const PERSIST_TABLE_STATE_FETCHER_KEY = 'persist-table-state';
export const PERSIST_TABLE_UI_FLAGS_FETCHER_KEY = 'persist-table-ui-flags';
export const MAX_COOKIE_ENTRY_VALUE_LENGTH = 10_000;
