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
  const renders = new Map(
    declaredColumns.map(({ key, render }) => [key, render]),
  );
  const withDeclaredRender = (column: TableColumn<Record<string, unknown>>) => {
    const { key, render: storedRender } = column;
    const render = renders.get(key);

    return storedRender === undefined ||
      render === undefined ||
      render === storedRender
      ? column
      : { ...column, render };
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
