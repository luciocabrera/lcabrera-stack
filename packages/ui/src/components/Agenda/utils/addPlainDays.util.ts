import { MS_PER_DAY } from '#ui/components/Agenda/Agenda.constants';

import { formatPlainDate } from './formatPlainDate.util';
import { parsePlainDate } from './parsePlainDate.util';

type AddPlainDaysArgs = {
  readonly date: string;
  readonly days: number;
};

export const addPlainDays = ({ date, days }: AddPlainDaysArgs) =>
  formatPlainDate(parsePlainDate(date) + days * MS_PER_DAY);
