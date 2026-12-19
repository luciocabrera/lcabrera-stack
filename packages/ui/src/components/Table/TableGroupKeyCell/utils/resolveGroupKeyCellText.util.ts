import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

type ResolveGroupKeyCellTextArgs = {
  readonly columnKey: string;
  readonly groupingKeys: readonly string[];
  readonly summary: TableGroupRowSummary;
  readonly translations: Translations['grouping'];
};

export const resolveGroupKeyCellText = ({
  columnKey,
  groupingKeys,
  summary,
  translations,
}: ResolveGroupKeyCellTextArgs) => {
  const entry = summary.path.find((level) => level.columnKey === columnKey);

  if (entry === undefined) {
    return groupingKeys[0] === columnKey && summary.path.length === 0
      ? { isInnermost: true, text: translations.grandTotal }
      : undefined;
  }

  const isInnermost = summary.path.at(-1)?.columnKey === columnKey;

  return {
    isInnermost,
    text:
      isInnermost && summary.isSubtotal
        ? translations.subtotal(entry.label)
        : entry.label,
  };
};
