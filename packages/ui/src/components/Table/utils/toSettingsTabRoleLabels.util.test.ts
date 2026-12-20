import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { toSettingsTabRoleLabels } from './toSettingsTabRoleLabels.util';

describe('toSettingsTabRoleLabels', () => {
  it('names each tab as the table settings panel does', () => {
    expect(
      toSettingsTabRoleLabels(DEFAULT_TRANSLATIONS.tableSettings),
    ).toStrictEqual({
      columns: 'Columns',
      details: 'Details',
      display: 'Display',
      filters: 'Filters',
      general: 'General',
      grouping: 'Grouping',
      sorting: 'Sorting',
    });
  });
});
