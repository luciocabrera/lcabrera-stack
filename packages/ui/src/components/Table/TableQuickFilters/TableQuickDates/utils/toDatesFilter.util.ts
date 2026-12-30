import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { parseDatesText } from './parseDatesText.util';

export const toDatesFilter = (text: string): ColumnFilter | undefined => {
  const { from, to } = parseDatesText(text);

  if (from !== '' && to !== '')
    return { operator: 'between', type: 'date', value: from, value2: to };
  if (from !== '') return { operator: 'onOrAfter', type: 'date', value: from };

  return to === ''
    ? undefined
    : { operator: 'onOrBefore', type: 'date', value: to };
};
