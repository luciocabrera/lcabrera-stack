import type { ColumnSizingState, DataKey } from '../../Table.types';

type MeasureColumnWidthsArgs<TData> = {
  readonly columnKeys: readonly DataKey<TData>[];
  readonly handle: HTMLElement;
};

/** The width each column is drawn at, read from the header cells beside a resize handle. A static table shares its spare room between its columns, so these are not the widths it was given. */
export const measureColumnWidths = <TData>({
  columnKeys,
  handle,
}: MeasureColumnWidthsArgs<TData>) => {
  const cells = [...(handle.closest('tr')?.children ?? [])];

  return Object.fromEntries(
    columnKeys.flatMap((key, index) => {
      const width = cells[index]?.getBoundingClientRect().width;

      return width ? [[key, width]] : [];
    }),
  ) as ColumnSizingState<TData>;
};
