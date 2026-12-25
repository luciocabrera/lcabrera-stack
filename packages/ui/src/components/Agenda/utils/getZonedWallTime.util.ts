import { getDateTimeFormatter } from '@lcabrera/utils/formatters/get-date-time-formatter.util';

type GetZonedWallTimeArgs = {
  readonly instant: number;
  readonly timeZone: string;
};

const PART_OPTIONS = {
  calendar: 'gregory',
  day: 'numeric',
  hour: 'numeric',
  hourCycle: 'h23',
  minute: 'numeric',
  month: 'numeric',
  numberingSystem: 'latn',
  second: 'numeric',
  year: 'numeric',
} as const satisfies Intl.DateTimeFormatOptions;

export const getZonedWallTime = ({
  instant,
  timeZone,
}: GetZonedWallTimeArgs) => {
  const parts = getDateTimeFormatter({
    options: { ...PART_OPTIONS, timeZone },
  }).formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return (
    Date.UTC(
      read('year'),
      read('month') - 1,
      read('day'),
      read('hour'),
      read('minute'),
      read('second'),
    ) + new Date(instant).getUTCMilliseconds()
  );
};
