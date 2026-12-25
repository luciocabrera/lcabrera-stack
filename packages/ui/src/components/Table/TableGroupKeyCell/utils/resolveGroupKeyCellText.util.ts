import type { TableGroupRowSummary } from '#ui/components/Table/Table.types';
import type { TableGroupKeyPeriod } from '#ui/components/Table/TableGroupKeyCell/TableGroupKeyCell.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { formatGroupKeyPeriodLabel } from './formatGroupKeyPeriodLabel.util';

type ResolveGroupKeyCellTextArgs = {
  readonly columnKey: string;
  readonly groupingKeys: readonly string[];
  readonly period?: TableGroupKeyPeriod;
  readonly summary: TableGroupRowSummary;
  readonly translations: Translations['grouping'];
};

export const resolveGroupKeyCellText = ({
  columnKey,
  groupingKeys,
  period,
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
  const label =
    period === undefined
      ? entry.label
      : formatGroupKeyPeriodLabel({
          ...period,
          key: entry.label,
          quarter: translations.periodQuarter,
        });

  return {
    isInnermost,
    text:
      isInnermost && summary.isSubtotal ? translations.subtotal(label) : label,
  };
};
