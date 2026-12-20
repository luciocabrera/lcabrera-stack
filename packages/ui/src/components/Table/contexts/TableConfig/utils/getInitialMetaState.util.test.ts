import { describe, expect, it } from 'vite-plus/test';

import {
  DEFAULT_OVERSCAN,
  DEFAULT_PLACEHOLDER_ROW_COUNT,
  INFINITE_SCROLL_THRESHOLD,
  INITIAL_PAGE_SIZE,
  IS_PREFETCH_ENABLED,
  LOAD_MORE_PAGE_SIZE,
} from '#ui/components/Table/Table.constants';

import { getInitialMetaState } from './getInitialMetaState.util';

describe('getInitialMetaState', () => {
  it('returns default values when no args provided', () => {
    const result = getInitialMetaState({});
    expect(result.density).toBeUndefined();
    expect(result.headerDensity).toBeUndefined();
    expect(result.enablePrefetch).toBe(IS_PREFETCH_ENABLED);
    expect(result.isBordered).toBe(true);
    expect(result.isStriped).toBeUndefined();
    expect(result.hasColumnLines).toBeUndefined();
    expect(result.isColumnSettingsOpen).toBe(false);
    expect(result.isColumnSettingsPinned).toBe(false);
    expect(result.isRounded).toBe(false);
    expect(result.isTableSettingsPinned).toBe(false);
    expect(result.isTableSettingsOpen).toBe(false);
    expect(result.initialPageSize).toBe(INITIAL_PAGE_SIZE);
    expect(result.loadMorePageSize).toBe(LOAD_MORE_PAGE_SIZE);
    expect(result.overscan).toBe(DEFAULT_OVERSCAN);
    expect(result.placeholderRowCount).toBe(DEFAULT_PLACEHOLDER_ROW_COUNT);
    expect(result.rowHeight).toBeUndefined();
    expect(result.tableSettingsExpandedFilters).toEqual([]);
    expect(result.tableSettingsSelectedTab).toBe('general');
    expect(result.threshold).toBe(INFINITE_SCROLL_THRESHOLD);
    expect(result.wasTableSettingsOpenBeforeColumnSettings).toBe(false);
    expect(result.persistenceKey).toBe('');
  });

  it('allows overriding individual fields', () => {
    const result = getInitialMetaState({
      density: 'comfortable',
      enablePrefetch: true,
      hasColumnLines: false,
      isBordered: false,
      isRounded: true,
      isStriped: false,
    });
    expect(result.density).toBe('comfortable');
    expect(result.enablePrefetch).toBe(true);
    expect(result.isBordered).toBe(false);
    expect(result.isRounded).toBe(true);
    expect(result.isStriped).toBe(false);
    expect(result.hasColumnLines).toBe(false);
  });

  it('passes through extra fields', () => {
    const result = getInitialMetaState({ persistenceKey: 'myTable' });
    expect(result.persistenceKey).toBe('myTable');
  });
});
