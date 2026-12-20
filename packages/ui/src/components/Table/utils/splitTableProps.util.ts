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

export const splitTableProps = <
  TData extends Record<string, unknown>,
  TResponse,
>({
  actions,
  cellPalette,
  cellRenderers,
  columns,
  customStylex,
  dataErrorSelector,
  dataSelector,
  dataTotalSelector,
  density,
  features,
  footer,
  hasColumnLines,
  headerDensity,
  icon,
  isFlexWrapperEnabled,
  isLoading,
  isStriped,
  layout,
  onLoadMore,
  response,
  shouldFillHeight,
  title,
  titleDensity,
  titleLevel,
  ...tableProps
}: SplitTablePropsArgs<TData, TResponse>) => ({
  own: {
    actions,
    cellPalette,
    cellRenderers,
    columns,
    customStylex,
    dataErrorSelector,
    dataSelector,
    dataTotalSelector,
    density,
    features,
    footer,
    hasColumnLines,
    headerDensity,
    icon,
    isFlexWrapperEnabled,
    isLoading,
    isStriped,
    layout,
    onLoadMore,
    response,
    shouldFillHeight,
    title,
    titleDensity,
    titleLevel,
  } satisfies Record<OwnTablePropKey, unknown>,
  tableProps,
});
