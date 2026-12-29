import { useEffect, useRef, useState } from 'react';

import type { DataKey } from '../../Table.types';

import { useSetColumnFilter } from '../../contexts/TableConfig/columns/actions';
import { useGetColumnFilter } from '../../contexts/TableConfig/columns/selectors';
import { useTableConfigContextValue } from '../../contexts/TableConfig/useTableConfigContextValue.hook';
import { useGetTableIsLoading } from '../../contexts/TableData/data/selectors';
import { readSearchText } from './readSearchText.util';

const TYPING_PAUSE_MS = 300;

type IsDraftOfArgs = {
  readonly applied: string;
  readonly draft: SearchDraft;
};

type SearchDraft = {
  readonly base: string;
  readonly text: string;
  readonly written: readonly string[];
};

const isDraftOf = ({ applied, draft }: IsDraftOfArgs) =>
  draft.base === applied || draft.written.includes(applied);

export const useQuickSearch = (columnKey: DataKey<Record<string, unknown>>) => {
  const { columnsStore } = useTableConfigContextValue();
  const filter = useGetColumnFilter(columnKey);
  const isLoading = useGetTableIsLoading();
  const setColumnFilter = useSetColumnFilter<Record<string, unknown>>();
  const [draft, setDraft] = useState<SearchDraft>();
  const [hasSearched, setHasSearched] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const applied = readSearchText(filter);
  const current =
    draft !== undefined && isDraftOf({ applied, draft }) ? draft : undefined;
  const written = current?.written ?? [];

  if (
    !isLoading &&
    current !== undefined &&
    written.length > 1 &&
    applied === written.at(-1)
  ) {
    setDraft({ ...current, written: [applied] });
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

    setDraft({ base: value, text, written: [...written, value] });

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
    const next = { base: applied, text, written };

    clearTimeout(timerRef.current);
    setDraft(next);
    timerRef.current = setTimeout(() => {
      const latest = readSearchText(
        columnsStore.get().columnFilters[columnKey],
      );

      if (isDraftOf({ applied: latest, draft: next })) {
        search(text);
      }
    }, TYPING_PAUSE_MS);
  };

  return {
    change,
    filter,
    hasSearched,
    search,
    text: current?.text ?? applied,
  };
};
