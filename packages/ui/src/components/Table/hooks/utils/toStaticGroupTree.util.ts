import { omitSingleRowSubtotals } from '#ui/components/Table/contexts/TableConfig/expansion/utils';
import { getTableGroupRowSummary } from '#ui/components/Table/utils/getTableGroupRowSummary.util';

type ToStaticGroupTreeArgs<TData> = {
  readonly data: readonly TData[];
  readonly hasSingleRowSubtotals?: boolean | undefined;
};

const NO_FOLDABLE_GROUP_PATHS: ReadonlySet<string> = new Set<string>();

export const toStaticGroupTree = <TData extends Record<string, unknown>>({
  data,
  hasSingleRowSubtotals,
}: ToStaticGroupTreeArgs<TData>) => ({
  foldableGroupPaths: NO_FOLDABLE_GROUP_PATHS,
  isTreeGrid: data.some((row) => getTableGroupRowSummary(row) !== undefined),
  rowMeta: undefined,
  rows: hasSingleRowSubtotals === false ? omitSingleRowSubtotals(data) : data,
});
