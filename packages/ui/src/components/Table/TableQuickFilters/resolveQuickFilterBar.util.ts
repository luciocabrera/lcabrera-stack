import type { TableColumn } from '../Table.types';
import type {
  DeclaredQuickFilter,
  QuickFilterChoice,
} from './TableQuickFilters.types';

import { getQuickControls } from './getQuickControls.util';

type ResolveQuickFilterBarArgs<TData> = {
  readonly canChoose: boolean;
  readonly columns: readonly TableColumn<TData>[];
  readonly quickFilters: readonly DeclaredQuickFilter[];
  readonly saved?: readonly string[];
};

type ToChoicesArgs = {
  readonly offered: readonly string[];
  readonly shown: readonly string[];
};

const toChoices = ({
  offered,
  shown,
}: ToChoicesArgs): readonly QuickFilterChoice[] => {
  const offeredKeys = new Set(offered);
  const shownKeys = new Set(
    shown.filter((columnKey) => offeredKeys.has(columnKey)),
  );

  return [
    ...[...shownKeys].map((columnKey) => ({ columnKey, isShown: true })),
    ...offered
      .filter((columnKey) => !shownKeys.has(columnKey))
      .map((columnKey) => ({ columnKey, isShown: false })),
  ];
};

export const resolveQuickFilterBar = <TData>({
  canChoose,
  columns,
  quickFilters,
  saved,
}: ResolveQuickFilterBarArgs<TData>) => {
  const controls = getQuickControls({ columns, quickFilters });
  const firstSearch = controls.find(({ control }) => control === 'search');
  const alwaysShownKeys = new Set(
    quickFilters
      .filter(({ isAlwaysShown }) => isAlwaysShown)
      .map(({ columnKey }) => columnKey),
  );
  const fixedKeys = new Set([
    ...(firstSearch === undefined ? [] : [String(firstSearch.column.key)]),
    ...controls
      .map(({ column: { key } }) => String(key))
      .filter((columnKey) => alwaysShownKeys.has(columnKey)),
  ]);
  const offered = getQuickControls({
    columns,
    quickFilters: columns.map(({ key }) => ({ columnKey: String(key) })),
  })
    .map(({ column: { key } }) => String(key))
    .filter((columnKey) => !fixedKeys.has(columnKey));
  const defaultChoices = toChoices({
    offered,
    shown: quickFilters.map(({ columnKey }) => columnKey),
  });

  if (!canChoose)
    return {
      choices: defaultChoices,
      controls,
      defaultChoices,
      fixedKeys: [...fixedKeys],
    };

  const choices =
    saved === undefined ? defaultChoices : toChoices({ offered, shown: saved });
  const barKeys = [
    ...fixedKeys,
    ...choices
      .filter(({ isShown }) => isShown)
      .map(({ columnKey }) => columnKey),
  ];

  return {
    choices,
    controls: getQuickControls({
      columns,
      quickFilters: barKeys.map((barKey) => ({
        columnKey: barKey,
        ...quickFilters.find(({ columnKey }) => columnKey === barKey),
      })),
    }),
    defaultChoices,
    fixedKeys: [...fixedKeys],
  };
};
