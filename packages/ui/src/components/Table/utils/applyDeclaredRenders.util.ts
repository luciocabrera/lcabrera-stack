import type {
  PinnedColumnPartitionState,
  TableColumn,
} from '#ui/components/Table/Table.types';

type ApplyDeclaredRendersArgs = {
  readonly declaredColumns:
    | PinnedColumnPartitionState['centerCols']
    | undefined;
  readonly partition: PinnedColumnPartitionState;
};

export const applyDeclaredRenders = ({
  declaredColumns = [],
  partition,
}: ApplyDeclaredRendersArgs): PinnedColumnPartitionState => {
  const declared = new Map(
    declaredColumns.map(({ key, render, renderLines }) => [
      key,
      { render, renderLines },
    ]),
  );
  const withDeclaredRender = (column: TableColumn<Record<string, unknown>>) => {
    const { key, render, renderLines } = column;
    const current = declared.get(key);
    const nextRender = render && (current?.render ?? render);
    const nextRenderLines =
      renderLines && (current?.renderLines ?? renderLines);

    return nextRender === render && nextRenderLines === renderLines
      ? column
      : {
          ...column,
          ...(nextRender && { render: nextRender }),
          ...(nextRenderLines && { renderLines: nextRenderLines }),
        };
  };

  const withDeclaredRenders = (
    columns: PinnedColumnPartitionState['centerCols'],
  ) => {
    const next = columns.map((column) => withDeclaredRender(column));

    return next.every((column, index) => column === columns[index])
      ? columns
      : next;
  };
  const centerCols = withDeclaredRenders(partition.centerCols);
  const leftPinnedCols = withDeclaredRenders(partition.leftPinnedCols);
  const rightPinnedCols = withDeclaredRenders(partition.rightPinnedCols);

  return centerCols === partition.centerCols &&
    leftPinnedCols === partition.leftPinnedCols &&
    rightPinnedCols === partition.rightPinnedCols
    ? partition
    : { centerCols, leftPinnedCols, rightPinnedCols };
};
