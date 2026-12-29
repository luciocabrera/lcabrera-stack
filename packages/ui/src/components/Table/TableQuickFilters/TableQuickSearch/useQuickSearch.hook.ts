import { useEffect, useRef, useState } from 'react';

import type { DataKey } from '../../Table.types';

import { useSetColumnFilter } from '../../contexts/TableConfig/columns/actions';
import { useGetColumnFilter } from '../../contexts/TableConfig/columns/selectors';
import { useTableConfigContextValue } from '../../contexts/TableConfig/useTableConfigContextValue.hook';
import { useGetTableIsLoading } from '../../contexts/TableData/data/selectors';
import { readSearchText } from './readSearchText.util';

const TYPING_PAUSE_MS = 300;

type SearchDraft = {
  readonly text: string;
  readonly written: readonly string[];
};

export const useQuickSearch = (columnKey: DataKey<Record<string, unknown>>) => {
  const { columnsStore } = useTableConfigContextValue();
  const filter = useGetColumnFilter(columnKey);
  const isLoading = useGetTableIsLoading();
  const setColumnFilter = useSetColumnFilter<Record<string, unknown>>();
  const [draft, setDraft] = useState<SearchDraft>();
  const [hasSearched, setHasSearched] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const applied = readSearchText(filter);
  const current = draft?.written.includes(applied) === true ? draft : undefined;
  const written = current?.written ?? [applied];

  const shownText = current?.text ?? applied;

  if (!isLoading && written.length !== 1) {
    setDraft({ text: shownText, written: [applied] });
  }

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    [],
  );

  const search = (text: string) => {
    clearTimeout(timerRef.current);

    const value = text.trim();
    const latest = readSearchText(columnsStore.get().columnFilters[columnKey]);

    setDraft({ text, written: [...written, value] });

    if (value === latest) return;

    setHasSearched(true);
    setColumnFilter({
      columnKey,
      filter:
        value === ''
          ? undefined
          : { operator: 'contains', type: 'text', value },
      searchStep: value === '' || latest === '' ? 'add' : 'replace',
    });
  };

  const change = (text: string) => {
    clearTimeout(timerRef.current);
    setDraft({ text, written });
    timerRef.current = setTimeout(() => {
      const latest = readSearchText(
        columnsStore.get().columnFilters[columnKey],
      );

      if (written.includes(latest)) search(text);
    }, TYPING_PAUSE_MS);
  };

  return {
    change,
    filter,
    hasSearched,
    search,
    text: shownText,
  };
};
