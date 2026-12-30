import type { ColumnFilter } from '#ui/types/filterOperators.types';

import type { DataKey } from '../../Table.types';

import { useQuickDraft } from '../useQuickDraft.hook';
import { readSearchText } from './readSearchText.util';

const toSearchFilter = (value: string): ColumnFilter | undefined =>
  value === '' ? undefined : { operator: 'contains', type: 'text', value };

export const useQuickSearch = (columnKey: DataKey<Record<string, unknown>>) => {
  const { change, filter, hasWritten, text, write } = useQuickDraft({
    columnKey,
    read: readSearchText,
    toFilter: toSearchFilter,
  });

  return { change, filter, hasSearched: hasWritten, search: write, text };
};
