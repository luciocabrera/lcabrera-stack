import type { TableAggregateFn, TableColumn } from '../Table.types';

type ResolveMeasureDrawingArgs<TData> = {
  readonly fn: TableAggregateFn;
  readonly source: Pick<TableColumn<TData>, 'align' | 'cell'>;
};

const SOURCE_UNIT_FNS: ReadonlySet<TableAggregateFn> = new Set([
  'avg',
  'max',
  'min',
  'sum',
]);

export const resolveMeasureDrawing = <TData>({
  fn,
  source: { align, cell },
}: ResolveMeasureDrawingArgs<TData>) =>
  SOURCE_UNIT_FNS.has(fn)
    ? {
        ...(align !== undefined && { align }),
        ...(cell !== undefined && { cell }),
      }
    : {};
