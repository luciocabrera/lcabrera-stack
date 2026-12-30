import { resolveGroupPathKey } from '#ui/components/Table/contexts/TableConfig/grouping/utils/resolveGroupPathKey.util';
import { getTableGroupRowSummary } from '#ui/components/Table/utils/getTableGroupRowSummary.util';

/** The rows without each subtotal that has one group directly under it; the grand total stays. */
export const omitSingleRowSubtotals = <TData extends Record<string, unknown>>(
  data: readonly TData[],
) => {
  const childCounts = new Map<string, number>();

  for (const row of data) {
    const path = getTableGroupRowSummary(row)?.path ?? [];
    const parentKey = resolveGroupPathKey(path.slice(0, -1));

    childCounts.set(parentKey, (childCounts.get(parentKey) ?? 0) + 1);
  }

  return data.filter((row) => {
    const summary = getTableGroupRowSummary(row);

    return (
      summary?.isSubtotal !== true ||
      summary.path.length === 0 ||
      childCounts.get(resolveGroupPathKey(summary.path)) !== 1
    );
  });
};
