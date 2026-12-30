import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { readDates } from '../../TableQuickFilters/TableQuickDates/utils/readDates.util';

export const hasReversedDates = (filter: ColumnFilter | undefined) => {
  const { from = '', to = '' } = readDates(filter) ?? {};

  return to !== '' && from > to;
};
