import type { ColumnFilter } from '#ui/types/filterOperators.types';

import type { DataKey } from '../../Table.types';

import { useQuickDraft } from '../useQuickDraft.hook';
import { readSearchText } from './readSearchText.util';

const toSearchFilter = (value: string): ColumnFilter | undefined =>
  value === '' ? undefined : { operator: 'contains', type: 'text', value };

const readEarlyText = (control: HTMLElement) =>
  (control as HTMLInputElement).value;

type UseQuickSearchArgs = {
  readonly columnKey: DataKey<Record<string, unknown>>;
  readonly controlId: string;
  readonly onWrite: () => void;
};

export const useQuickSearch = ({
  columnKey,
  controlId,
  onWrite,
}: UseQuickSearchArgs) => {
  const { change, filter, text, write } = useQuickDraft({
    columnKey,
    controlId,
    onWrite,
    read: readSearchText,
    readEarly: readEarlyText,
    toFilter: toSearchFilter,
  });

  return { change, filter, search: write, text };
};
