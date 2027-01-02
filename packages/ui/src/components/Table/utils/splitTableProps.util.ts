import type { ComponentPropsWithRef } from 'react';

import type { TableProps } from '../Table.types';
import type { TableGridContentProps } from '../TableGrid/TableGrid.types';

type OwnTablePropKey = keyof Omit<
  TableProps<Record<string, unknown>, unknown>,
  Exclude<keyof ComponentPropsWithRef<'table'>, 'title'>
>;

type SplitTablePropsArgs<
  TData extends Record<string, unknown>,
  TResponse,
> = Omit<TableGridContentProps<TData, TResponse>, 'dataState'> & {
  readonly response?: unknown;
};

const OWN_TABLE_PROP_KEYS = {
  actions: true,
  activeFilterChips: true,
  canChooseQuickFilters: true,
  cardFields: true,
  cellPalette: true,
  cellRenderers: true,
  columns: true,
  columnWidthsKey: true,
  compactBelow: true,
  compactLayout: true,
  customStylex: true,
  dataErrorSelector: true,
  dataSelector: true,
  dataTotalSelector: true,
  density: true,
  emptyNotice: true,
  emptySearch: true,
  features: true,
  footer: true,
  hasColumnLines: true,
  headerDensity: true,
  icon: true,
  initialSorting: true,
  isFlexWrapperEnabled: true,
  isLoading: true,
  isStriped: true,
  layout: true,
  onLoadMore: true,
  quickActions: true,
  quickFilters: true,
  renderLinesFooter: true,
  response: true,
  shouldFillHeight: true,
  sortMode: true,
  title: true,
  titleDensity: true,
  titleLevel: true,
  verticalAlign: true,
  viewMode: true,
  viewSwitchKey: true,
} as const satisfies Record<OwnTablePropKey, true>;

const isOwnTablePropKey = (key: string) =>
  Object.hasOwn(OWN_TABLE_PROP_KEYS, key);

export const splitTableProps = <
  TData extends Record<string, unknown>,
  TResponse,
>(
  props: SplitTablePropsArgs<TData, TResponse>,
) => {
  const entries = Object.entries(props);

  return {
    own: Object.fromEntries(
      entries.filter(([key]) => isOwnTablePropKey(key)),
    ) as Pick<SplitTablePropsArgs<TData, TResponse>, OwnTablePropKey>,
    tableProps: Object.fromEntries(
      entries.filter(([key]) => !isOwnTablePropKey(key)),
    ) as Omit<SplitTablePropsArgs<TData, TResponse>, OwnTablePropKey>,
  };
};
