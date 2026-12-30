import { useEffect, useRef, useState } from 'react';

import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { useAdoptEarlyInput } from '#ui/components/Form/fields/useAdoptEarlyInput.hook';

import type { DataKey } from '../Table.types';

import { useSetColumnFilter } from '../contexts/TableConfig/columns/actions';
import { useGetColumnFilter } from '../contexts/TableConfig/columns/selectors';
import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { useGetTableIsLoading } from '../contexts/TableData/data/selectors';
import { getEarlyChange } from './getEarlyChange.util';

const TYPING_PAUSE_MS = 300;

type QuickDraft = {
  readonly isHeld?: boolean;
  readonly text: string;
  readonly written: readonly string[];
};

type UseQuickDraftArgs = {
  readonly columnKey: DataKey<Record<string, unknown>>;
  readonly controlId: string;
  readonly hasStepPerChange?: boolean;
  readonly onWrite: () => void;
  readonly read: (filter: ColumnFilter | undefined) => string;
  readonly readEarly: (control: HTMLElement) => string | undefined;
  readonly toFilter: (text: string) => ColumnFilter | undefined;
};

export const useQuickDraft = ({
  columnKey,
  controlId,
  hasStepPerChange = false,
  onWrite,
  read,
  readEarly,
  toFilter,
}: UseQuickDraftArgs) => {
  const { columnsStore } = useTableConfigContextValue();
  const filter = useGetColumnFilter(columnKey);
  const isLoading = useGetTableIsLoading();
  const setColumnFilter = useSetColumnFilter<Record<string, unknown>>();
  const [draft, setDraft] = useState<QuickDraft>();
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastWrittenRef = useRef<string>(undefined);
  const applied = read(filter);
  const current = draft?.written.includes(applied) === true ? draft : undefined;
  const written = current?.written ?? [applied];

  const isHeld = current?.isHeld;
  const shownText = current?.text ?? applied;

  if (draft !== undefined && current === undefined) {
    setDraft(undefined);
  } else if (!isLoading && written.length !== 1) {
    setDraft({ isHeld, text: shownText, written: [applied] });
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
    setDraft({ isHeld: true, text, written });
  };

  const drop = () => {
    setDraft(undefined);
  };

  const write = (text: string) => {
    clearTimeout(timerRef.current);

    const value = text.trim();
    const latest = readLatest();

    setDraft({ text, written: [...written, value] });
    lastWrittenRef.current = value;

    if (value === latest) return;

    onWrite();
    setColumnFilter({
      columnKey,
      filter: toFilter(value),
      searchStep:
        hasStepPerChange || value === '' || latest === '' ? 'add' : 'replace',
    });
  };

  const change = (text: string) => {
    clearTimeout(timerRef.current);
    setDraft({ text, written });
    timerRef.current = setTimeout(() => {
      const latest = readLatest();

      if (lastWrittenRef.current === latest || written.includes(latest))
        write(text);
    }, TYPING_PAUSE_MS);
  };

  useAdoptEarlyInput({
    adopt: (control) => {
      const early = getEarlyChange({
        early: readEarly(control),
        shown: shownText,
      });

      if (early !== undefined) change(early);
    },
    fieldId: controlId,
  });

  return { change, drop, filter, hold, isHeld, text: shownText, write };
};
