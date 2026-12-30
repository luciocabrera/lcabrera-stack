import { useEffect, useRef, useState } from 'react';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import type { DataKey } from '../Table.types';

import { useSetColumnFilter } from '../contexts/TableConfig/columns/actions';
import { useGetColumnFilter } from '../contexts/TableConfig/columns/selectors';
import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { useGetTableIsLoading } from '../contexts/TableData/data/selectors';

const TYPING_PAUSE_MS = 300;

type QuickDraft = {
  readonly text: string;
  readonly written: readonly string[];
};

type UseQuickDraftArgs = {
  readonly columnKey: DataKey<Record<string, unknown>>;
  readonly hasStepPerChange?: boolean;
  readonly read: (filter: ColumnFilter | undefined) => string;
  readonly toFilter: (text: string) => ColumnFilter | undefined;
};

export const useQuickDraft = ({
  columnKey,
  hasStepPerChange = false,
  read,
  toFilter,
}: UseQuickDraftArgs) => {
  const { columnsStore } = useTableConfigContextValue();
  const filter = useGetColumnFilter(columnKey);
  const isLoading = useGetTableIsLoading();
  const setColumnFilter = useSetColumnFilter<Record<string, unknown>>();
  const [draft, setDraft] = useState<QuickDraft>();
  const [hasWritten, setHasWritten] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const applied = read(filter);
  const current = draft?.written.includes(applied) === true ? draft : undefined;
  const written = current?.written ?? [applied];

  const shownText = current?.text ?? applied;

  if (draft !== undefined && current === undefined) {
    setDraft(undefined);
  } else if (!isLoading && written.length !== 1) {
    setDraft({ text: shownText, written: [applied] });
  }

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    [],
  );

  const readLatest = () => read(columnsStore.get().columnFilters[columnKey]);

  const hold = (text: string) => {
    clearTimeout(timerRef.current);
    setDraft({ text, written });
  };

  const drop = () => {
    clearTimeout(timerRef.current);
    setDraft(undefined);
  };

  const write = (text: string) => {
    clearTimeout(timerRef.current);

    const value = text.trim();
    const latest = readLatest();

    setDraft({ text, written: [...written, value] });

    if (value === latest) return;

    setHasWritten(true);
    setColumnFilter({
      columnKey,
      filter: toFilter(value),
      searchStep:
        hasStepPerChange || value === '' || latest === '' ? 'add' : 'replace',
    });
  };

  const change = (text: string) => {
    hold(text);
    timerRef.current = setTimeout(() => {
      if (written.includes(readLatest())) write(text);
    }, TYPING_PAUSE_MS);
  };

  return { change, drop, filter, hasWritten, hold, text: shownText, write };
};
