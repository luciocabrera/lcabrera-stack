import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

type ResolveGroupKeyCellTextArgs = {
  readonly columnKey: string;
  readonly groupingKeys: readonly string[];
  readonly labels: Labels['grouping'];
  readonly summary: TableGroupRowSummary;
};

export const resolveGroupKeyCellText = ({
  columnKey,
  groupingKeys,
  labels,
  summary,
}: ResolveGroupKeyCellTextArgs) => {
  const entry = summary.path.find((level) => level.columnKey === columnKey);

  if (entry === undefined) {
    return groupingKeys[0] === columnKey && summary.path.length === 0
      ? { isInnermost: true, text: labels.grandTotal }
      : undefined;
  }

  const isInnermost = summary.path.at(-1)?.columnKey === columnKey;

  return {
    isInnermost,
    text:
      isInnermost && summary.isSubtotal
        ? labels.subtotal(entry.label)
        : entry.label,
  };
};
