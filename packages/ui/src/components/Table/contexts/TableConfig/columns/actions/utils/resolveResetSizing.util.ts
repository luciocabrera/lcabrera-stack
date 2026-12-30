import type {
  ColumnSizingState,
  DataKey,
} from '#ui/components/Table/Table.types';

type ResolveResetSizingArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly columnSizing: ColumnSizingState<TData>;
  /** What each column is drawn at while no column has a width of its own. */
  readonly firstWidths: ColumnSizingState<TData>;
};

const SAME_WIDTH_TOLERANCE = 1;

/** The widths left after one column goes back to its first width. Once every other column is at its first width too, nothing is held and the columns share the table again. */
export const resolveResetSizing = <TData>({
  columnKey,
  columnSizing,
  firstWidths,
}: ResolveResetSizingArgs<TData>): ColumnSizingState<TData> => {
  const keys = Object.keys(columnSizing) as DataKey<TData>[];
  const hasOtherResized = keys.some(
    (key) =>
      key !== columnKey &&
      Math.abs(columnSizing[key] - firstWidths[key]) >= SAME_WIDTH_TOLERANCE,
  );

  return hasOtherResized
    ? { ...columnSizing, [columnKey]: firstWidths[columnKey] }
    : ({} as ColumnSizingState<TData>);
};
