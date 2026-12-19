import type { TableColumn } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { parseTableAggregateToken } from './tableAggregateToken.util';

type ResolveAggregateColumnLabelArgs<TData> = {
  readonly columnKey: string;
  readonly columns: readonly TableColumn<TData>[];
  readonly translations: Pick<Translations, 'aggregates' | 'grouping'>;
};

export const resolveAggregateColumnLabel = <TData>({
  columnKey,
  columns,
  translations,
}: ResolveAggregateColumnLabelArgs<TData>) => {
  if (columns.some((column) => String(column.key) === columnKey)) return;

  const aggregate = parseTableAggregateToken(columnKey);

  if (aggregate === undefined) return;

  const source = columns.find(
    (column) => String(column.key) === aggregate.columnKey,
  );

  return translations.grouping.aggregateOf({
    aggregate: translations.aggregates[aggregate.fn],
    column: source?.label ?? aggregate.columnKey,
  });
};
