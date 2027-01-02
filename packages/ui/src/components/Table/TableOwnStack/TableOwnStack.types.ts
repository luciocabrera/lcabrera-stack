import type { ReactNode } from 'react';

import type { TableColumn, TableProps } from '../Table.types';

export type TableOwnStackChromeProvidersProps<
  TData extends Record<string, unknown>,
> = {
  readonly children: ReactNode;
  readonly columns: readonly TableColumn<TData>[];
};

export type TableOwnStackProps<TData extends Record<string, unknown>> = Pick<
  TableProps<TData, readonly TData[]>,
  'columnWidthsKey' | 'initialSorting' | 'layout' | 'sortMode' | 'title'
> &
  TableOwnStackChromeProvidersProps<TData> & {
    readonly hasChrome: boolean;
  };

export type TableWidthsSaveProviderProps = {
  readonly children: ReactNode;
  readonly tableKey: string;
};
