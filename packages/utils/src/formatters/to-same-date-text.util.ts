/**
 * Engines ship different language data, so a server and a browser can write one date two ways.
 * In day-first English they differ by the comma after a leading weekday, and hydration fails on it.
 */

import { resolveLocale } from './resolve-locale.util';

type ToSameDateTextArgs = {
  readonly locale?: string;
  readonly text: string;
};

const WEEKDAY_BEFORE_DAY = /^(\p{L}+),(?= \d)/u;

export const toSameDateText = ({ locale, text }: ToSameDateTextArgs) =>
  new Intl.Locale(resolveLocale({ locale })).language === 'en'
    ? text.replace(WEEKDAY_BEFORE_DAY, '$1')
    : text;
