import type { TableColumn, TableMeasureHeadings } from '../Table.types';

type HasColumnHeadingsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly measureHeadings: TableMeasureHeadings | undefined;
};

/** Whether the label of its column is enough to head each measure: asked for, and no two measures would get the same heading. */
export const hasColumnHeadings = <TData>({
  columns,
  measureHeadings,
}: HasColumnHeadingsArgs<TData>) => {
  if (measureHeadings !== 'column') return false;

  const measures = columns.filter(
    ({ headerGroupLabel }) => headerGroupLabel !== undefined,
  );
  const names = new Set(
    measures.map(({ headerGroupLabel }) => headerGroupLabel),
  );

  return (
    names.size === measures.length &&
    measures.every(({ measure }) => measure?.axisHeader === undefined)
  );
};
