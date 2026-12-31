import { use } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import {
  useGetColumnFilters,
  useGetColumns,
} from '../contexts/TableConfig/columns/selectors';
import {
  useGetTableLocale,
  useGetTableLockedFilters,
} from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { getFilterSummary } from '../filters/utils/getFilterSummary.util';
import { useQuickFilterBar } from '../hooks/useQuickFilterBar.hook';

export const useActiveFilterChips = () => {
  const translations = useTranslations();
  const { activeFilterChips } = use(TablePresentationContext);
  const { controls } = useQuickFilterBar();
  const columns = useGetColumns<Record<string, unknown>>();
  const columnFilters = useGetColumnFilters<Record<string, unknown>>();
  const locale = useGetTableLocale();
  const required = useGetTableLockedFilters()?.entries ?? [];
  const keysInBar = new Set<string>(
    activeFilterChips === 'all' ? [] : controls.map(({ column }) => column.key),
  );
  const active = columns.flatMap((column) => {
    const summary = getFilterSummary({
      column,
      filter: columnFilters[column.key],
      locale,
      translations,
    });

    return summary === undefined
      ? []
      : [{ key: column.key, text: `${column.label}: ${summary}` }];
  });

  return {
    activeKeys: active.map(({ key }) => key),
    chips:
      activeFilterChips === 'none'
        ? []
        : [
            ...active
              .filter(({ key }) => !keysInBar.has(key))
              .map((chip) => ({ ...chip, isRequired: false })),
            ...required.map(({ columnKey, label, value }) => ({
              isRequired: true,
              key: `required-${columnKey}`,
              text: `${label}: ${value}`,
            })),
          ],
  };
};
