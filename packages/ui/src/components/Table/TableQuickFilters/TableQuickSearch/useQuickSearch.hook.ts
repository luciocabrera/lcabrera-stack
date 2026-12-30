import type { ColumnFilter } from '#ui/types/filterOperators.types';

import type { DataKey } from '../../Table.types';

import { useQuickDraft } from '../useQuickDraft.hook';
import { readSearchText } from './readSearchText.util';

const toSearchFilter = (value: string): ColumnFilter | undefined =>
  value === '' ? undefined : { operator: 'contains', type: 'text', value };

type UseQuickSearchArgs = {
  readonly columnKey: DataKey<Record<string, unknown>>;
  readonly onWrite: () => void;
};

export const useQuickSearch = ({ columnKey, onWrite }: UseQuickSearchArgs) => {
  const { change, filter, text, write } = useQuickDraft({
    columnKey,
    onWrite,
    read: readSearchText,
    toFilter: toSearchFilter,
  });

  return { change, filter, search: write, text };
};
