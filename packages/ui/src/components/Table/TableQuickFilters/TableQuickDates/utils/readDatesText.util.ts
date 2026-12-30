import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { areDatesWhole } from './areDatesWhole.util';
import { readDates } from './readDates.util';
import { toDatesText } from './toDatesText.util';

export const readDatesText = (filter: ColumnFilter | undefined) => {
  const dates = readDates(filter);

  return dates !== undefined && areDatesWhole(dates) ? toDatesText(dates) : '';
};
