/**
 * Engines ship different language data, so a server and a browser can write one date two ways.
 * In day-first English they differ by the comma after a weekday, and hydration fails on it.
 */

import { resolveLocale } from './resolve-locale.util';

type ToSameDateTextArgs = {
  readonly locale?: string;
  readonly parts: readonly Pick<Intl.DateTimeFormatPart, 'type' | 'value'>[];
};

export const toSameDateText = ({ locale, parts }: ToSameDateTextArgs) => {
  const isEnglish =
    new Intl.Locale(resolveLocale({ locale })).language === 'en';

  return parts
    .map(({ value }, index) => {
      const isBetweenWeekdayAndDay =
        parts[index - 1]?.type === 'weekday' &&
        parts[index + 1]?.type === 'day';

      return isEnglish && isBetweenWeekdayAndDay ? ' ' : value;
    })
    .join('');
};
