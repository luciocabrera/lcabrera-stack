import type { TableColumn, TableMeasureHeadings } from '../Table.types';

type HasColumnHeadingsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly measureHeadings: TableMeasureHeadings | undefined;
};

/** Whether the label of its column is enough to head each measure: asked for, no two measures would get the same heading, and no column that is not a measure has a band of its own. */
export const hasColumnHeadings = <TData>({
  columns,
  measureHeadings,
}: HasColumnHeadingsArgs<TData>) => {
  if (measureHeadings !== 'column') return false;

  const banded = columns.filter(
    ({ headerGroupLabel }) => headerGroupLabel !== undefined,
  );
  const names = new Set(banded.map(({ headerGroupLabel }) => headerGroupLabel));

  return (
    names.size === banded.length &&
    banded.every(
      ({ measure }) =>
        measure !== undefined && measure.axisHeader === undefined,
    )
  );
};
