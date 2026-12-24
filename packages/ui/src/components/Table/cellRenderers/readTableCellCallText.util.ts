import type { TableColumn } from '#ui/components/Table/Table.types';

import type { TableCellCallOutcome } from './cellRenderers.types';

import { toTableCellCallArgs } from './toTableCellCallArgs.util';

type ReadTableCellCallTextArgs<TData> = {
  readonly col: TableColumn<TData>;
  readonly locale: string;
  readonly outcome: TableCellCallOutcome | undefined;
  readonly row: TData;
  readonly value: unknown;
};

export const readTableCellCallText = <TData>({
  col,
  locale,
  outcome,
  row,
  value,
}: ReadTableCellCallTextArgs<TData>) => {
  if (outcome?.status !== 'resolved') return;

  return outcome.renderer.toText?.(
    toTableCellCallArgs({ col, locale, params: outcome.params, row, value }),
  );
};
