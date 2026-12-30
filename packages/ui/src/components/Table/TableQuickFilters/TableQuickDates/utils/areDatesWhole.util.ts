import type { QuickDates } from '../TableQuickDates.types';

const DAY = /^[1-9]\d{3}-\d{2}-\d{2}$/;

export const areDatesWhole = ({ from, to }: QuickDates) =>
  [from, to].every((day) => day === '' || DAY.test(day));
