import { getHourWidth } from './getHourWidth.util';

type GetUtcTimeOptionsArgs = {
  readonly locale: string;
  readonly value: Date;
};

export const getUtcTimeOptions = ({
  locale,
  value,
}: GetUtcTimeOptionsArgs): Intl.DateTimeFormatOptions | undefined => {
  const minutes = { hour: getHourWidth(locale), minute: '2-digit' } as const;
  const seconds = { ...minutes, second: '2-digit' } as const;

  if (value.getUTCMilliseconds() !== 0) {
    return { ...seconds, fractionalSecondDigits: 3 };
  }

  if (value.getUTCSeconds() !== 0) return seconds;

  return value.getUTCHours() === 0 && value.getUTCMinutes() === 0
    ? undefined
    : minutes;
};
