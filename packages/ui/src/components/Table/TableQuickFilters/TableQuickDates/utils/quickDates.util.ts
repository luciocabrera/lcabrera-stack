import type { ColumnFilter } from '#ui/types/filterOperators.types';

const DAY = /^[1-9]\d{3}-\d{2}-\d{2}$/;
const SEPARATOR = '/';

type QuickDates = {
  readonly from: string;
  readonly to: string;
};

const isDayOrEmpty = (day: string) => day === '' || DAY.test(day);

export const toDatesText = ({ from, to }: QuickDates) =>
  from === '' && to === '' ? '' : `${from}${SEPARATOR}${to}`;

export const parseDatesText = (text: string) => {
  const [from = '', to = ''] = text.split(SEPARATOR);

  return { from, to };
};

export const areDatesWhole = ({ from, to }: QuickDates) =>
  isDayOrEmpty(from) && isDayOrEmpty(to);

const readDates = (filter: ColumnFilter | undefined) => {
  if (filter?.type !== 'date') return { from: '', to: '' };

  const { operator, value, value2 = '' } = filter;

  switch (operator) {
    case 'between': {
      return { from: value, to: value2 };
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
      return { from: '', to: '' };
    }
  }
};

export const readDatesText = (filter: ColumnFilter | undefined) => {
  const dates = readDates(filter);

  return areDatesWhole(dates) ? toDatesText(dates) : '';
};

export const toDatesFilter = (text: string): ColumnFilter | undefined => {
  const { from, to } = parseDatesText(text);

  if (from !== '' && to !== '')
    return { operator: 'between', type: 'date', value: from, value2: to };
  if (from !== '') return { operator: 'onOrAfter', type: 'date', value: from };

  return to === ''
    ? undefined
    : { operator: 'onOrBefore', type: 'date', value: to };
};
