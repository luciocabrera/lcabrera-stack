import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { readDates } from '../../TableQuickFilters/TableQuickDates/utils/readDates.util';

export const hasReversedDates = (filter: ColumnFilter | undefined) => {
  const dates = readDates(filter);

  return dates !== undefined && dates.to !== '' && dates.from > dates.to;
};
