import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';

type CreateActionsColumnOverrides<TData extends Record<string, unknown>> =
  Partial<TableColumn<TData>>;

export const createActionsColumn = <TData extends Record<string, unknown>>(
  overrides: CreateActionsColumnOverrides<TData> = {},
) => {
  return {
    ...(overrides.rowActions !== undefined && { align: 'end' as const }),
    isFilterable: false,
    isGroupable: false,
    isHeaderHidden: true,
    isResizable: false,
    isSortable: false,
    isStatic: true,
    label: DEFAULT_TRANSLATIONS.table.actions,
    maxWidth: 32,
    minWidth: 32,
    ...overrides,
    key: ACTIONS_COLUMN_KEY,
  };
};
