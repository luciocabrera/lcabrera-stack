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

  return {
    centerCols: partition.centerCols.map((column) =>
      withDeclaredRender(column),
    ),
    leftPinnedCols: partition.leftPinnedCols.map((column) =>
      withDeclaredRender(column),
    ),
    rightPinnedCols: partition.rightPinnedCols.map((column) =>
      withDeclaredRender(column),
    ),
  };
};
