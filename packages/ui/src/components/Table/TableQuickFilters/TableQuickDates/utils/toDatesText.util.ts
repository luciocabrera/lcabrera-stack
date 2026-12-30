import type { QuickDates } from '../TableQuickDates.types';

export const toDatesText = ({ from, to }: QuickDates) =>
  from === '' && to === '' ? '' : `${from}/${to}`;
