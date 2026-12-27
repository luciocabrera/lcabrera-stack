type SelectCurrentRowsArgs<TData> = {
  readonly incomingRows: readonly TData[] | undefined;
  readonly storedRows: readonly TData[];
  readonly syncedRows: readonly unknown[] | undefined;
};

export const selectCurrentRows = <TData>({
  incomingRows,
  storedRows,
  syncedRows,
}: SelectCurrentRowsArgs<TData>) =>
  incomingRows === undefined || incomingRows === syncedRows
    ? storedRows
    : incomingRows;
