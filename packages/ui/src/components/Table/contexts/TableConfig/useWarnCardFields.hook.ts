import { use, useEffect } from 'react';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { TableCellRenderingContext } from '#ui/components/Table/contexts/TableCellRendering/TableCellRenderingContext.context';
import { useHasTableCards } from '#ui/components/Table/hooks/useHasTableCards.hook';
import { describeCardFieldIssues } from '#ui/components/Table/utils/describeCardFieldIssues.util';

import { TableCardFieldsContext } from './TableCardFieldsContext.context';

export const useWarnCardFields = <TData>(
  columns: readonly TableColumn<TData>[],
) => {
  const { warnOnce } = use(TableCellRenderingContext);
  const cardFields = use(TableCardFieldsContext);
  const hasCards = useHasTableCards();

  useEffect(() => {
    if (!hasCards || cardFields === undefined || !import.meta.env.DEV) return;

    const issues = describeCardFieldIssues({
      cardFields,
      columns: columns as readonly TableColumn<Record<string, unknown>>[],
    });

    for (const message of issues) warnOnce?.(message);
  }, [cardFields, columns, hasCards, warnOnce]);
};
