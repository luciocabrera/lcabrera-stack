/**
 * Engines ship different language data, so a server and a browser can write one date two ways.
 * In day-first English they differ by the comma after a weekday and by the spaces around the
 * dash between two days of one month, and hydration fails on either.
 */

import { memoizeByKey } from './memoize-by-key.util';
import { resolveLocale } from './resolve-locale.util';

type ToSameDateTextArgs = {
  readonly locale?: string;
  readonly parts: readonly Pick<Intl.DateTimeFormatPart, 'type' | 'value'>[];
};

const readIsEnglish = memoizeByKey({
  create: (locale: string) => new Intl.Locale(locale).language === 'en',
  toKey: String,
});

type IsLiteralAtArgs = Pick<ToSameDateTextArgs, 'parts'> & {
  readonly index: number;
};

const isDayFirstRangeDash = ({ index, parts }: IsLiteralAtArgs) =>
  parts[index - 1]?.type === 'day' &&
  parts[index + 1]?.type === 'day' &&
  parts[index + 3]?.type === 'month';

const isWeekdaySeparator = ({ index, parts }: IsLiteralAtArgs) =>
  parts[index - 1]?.type === 'weekday' && parts[index + 1]?.type === 'day';

export const toSameDateText = ({ locale, parts }: ToSameDateTextArgs) => {
  const isEnglish = readIsEnglish(resolveLocale({ locale }));

  return parts
    .map(({ value }, index) => {
      if (isEnglish && isWeekdaySeparator({ index, parts })) return ' ';
      if (isEnglish && isDayFirstRangeDash({ index, parts }))
        return value.trim();

      return value;
    })
    .join('');
};
