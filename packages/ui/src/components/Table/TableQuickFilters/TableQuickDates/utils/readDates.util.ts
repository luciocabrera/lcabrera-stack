import type { ColumnFilter } from '#ui/types/filterOperators.types';

export const readDates = (filter: ColumnFilter | undefined) => {
  if (filter?.type !== 'date') return;

  const { operator, value, value2 } = filter;

  switch (operator) {
    case 'between': {
      return value2 === undefined ? undefined : { from: value, to: value2 };
    }
    case 'equals': {
      return { from: value, to: value };
    }
    case 'onOrAfter': {
      return { from: value, to: '' };
    }
    case 'onOrBefore': {
      return { from: '', to: value };
    }
    default: {
      return;
    }
  }
};
