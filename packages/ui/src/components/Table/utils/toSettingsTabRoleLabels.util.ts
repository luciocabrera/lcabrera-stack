import type { Translations } from '#ui/contexts/TranslationsContext';

import type { TableSettingsTabRole } from '../Table.types';

export const toSettingsTabRoleLabels = (
  translations: Translations['tableSettings'],
): Readonly<Record<TableSettingsTabRole, string>> => ({
  columns: translations.columnsTab,
  details: translations.detailsTab,
  display: translations.displayTab,
  filters: translations.filtersTab,
  general: translations.generalTab,
  grouping: translations.groupingTab,
  sorting: translations.sortingTab,
});
