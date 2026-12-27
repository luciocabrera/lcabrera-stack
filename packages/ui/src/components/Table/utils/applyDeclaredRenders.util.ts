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
