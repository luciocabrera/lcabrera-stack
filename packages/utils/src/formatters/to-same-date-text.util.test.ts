import { describe, expect, it } from 'vite-plus/test';

import { toSameDateText } from './to-same-date-text.util';

type ToPartsArgs = {
  readonly locale: string;
  readonly options: Intl.DateTimeFormatOptions;
};

const THIN_SPACE = '\u{2009}';
const DATE = new Date('2026-12-28T10:05:00Z');
const NEXT_MONTH_DATE = new Date('2027-01-03T10:05:00Z');

const toParts = ({ locale, options }: ToPartsArgs) =>
  new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: 'UTC',
  }).formatToParts(DATE);

const toRangeParts = ({ locale, options }: ToPartsArgs) =>
  new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: 'UTC',
  }).formatRangeToParts(DATE, NEXT_MONTH_DATE);

const toDayFirstParts = (separator: string) =>
  [
    { type: 'weekday', value: 'Mon' },
    { type: 'literal', value: separator },
    { type: 'day', value: '28' },
    { type: 'literal', value: ' ' },
    { type: 'month', value: 'Dec' },
  ] as const;

const toDayRangeParts = (separator: string) =>
  [
    { type: 'day', value: '18' },
    { type: 'literal', value: separator },
    { type: 'day', value: '24' },
    { type: 'literal', value: ' ' },
    { type: 'month', value: 'January' },
    { type: 'literal', value: ' ' },
    { type: 'year', value: '2027' },
  ] as const;

describe('toSameDateText', () => {
  it.each([', ', ' '])(
    'gives one spelling when the engine separates the weekday with "%s"',
    (separator) => {
      expect(
        toSameDateText({ locale: 'en-GB', parts: toDayFirstParts(separator) }),
      ).toBe('Mon 28 Dec');
    },
  );

  it.each([' – ', `${THIN_SPACE}–${THIN_SPACE}`, '–'])(
    'gives one spelling when the engine writes "%s" between two days',
    (separator) => {
      expect(
        toSameDateText({ locale: 'en-GB', parts: toDayRangeParts(separator) }),
      ).toBe('18–24 January 2027');
    },
  );

  it('leaves the dash between two days as it is in another language', () => {
    expect(
      toSameDateText({ locale: 'nl-NL', parts: toDayRangeParts(' – ') }),
    ).toBe('18 – 24 January 2027');
  });

  it('leaves the dash between two days of different months', () => {
    const space = { type: 'literal', value: ' ' } as const;

    expect(
      toSameDateText({
        locale: 'en-GB',
        parts: [
          { type: 'day', value: '28' },
          space,
          { type: 'month', value: 'December' },
          { type: 'literal', value: ' – ' },
          { type: 'day', value: '3' },
          space,
          { type: 'month', value: 'January' },
        ],
      }),
    ).toBe('28 December – 3 January');
  });

  it('leaves the dash between two days that follow their month', () => {
    const [day, dash, lastDay, space, month] = toDayRangeParts(' – ');

    expect(
      toSameDateText({
        locale: 'en-US',
        parts: [month, space, day, dash, lastDay],
      }),
    ).toBe('January 18 – 24');
  });

  it.each([undefined, 'not_a_locale'])(
    'uses the default locale for %s, as the formatter does',
    (locale) => {
      expect(toSameDateText({ locale, parts: toDayFirstParts(', ') })).toBe(
        'Mon 28 Dec',
      );
    },
  );

  it('writes a numeric day-first date without the comma', () => {
    const locale = 'en-GB';
    const parts = toParts({
      locale,
      options: {
        day: 'numeric',
        month: 'numeric',
        weekday: 'long',
        year: 'numeric',
      },
    });

    expect(toSameDateText({ locale, parts })).toBe('Monday 28/12/2026');
  });

  it.each<ToPartsArgs & { readonly expected: string }>([
    {
      expected: 'Monday, December 28, 2026',
      locale: 'en-US',
      options: { dateStyle: 'full' },
    },
    {
      expected: 'Mon, 12/28',
      locale: 'en-US',
      options: { day: 'numeric', month: 'numeric', weekday: 'short' },
    },
    {
      expected: 'lunes, 28 de diciembre de 2026',
      locale: 'es-ES',
      options: { dateStyle: 'full' },
    },
    {
      expected: '28/12/2026, 10:05',
      locale: 'en-GB',
      options: { dateStyle: 'short', timeStyle: 'short' },
    },
  ])('leaves "$expected" as it is in $locale', ({ expected, ...args }) => {
    expect(toSameDateText({ locale: args.locale, parts: toParts(args) })).toBe(
      expected,
    );
  });

  it.each<ToPartsArgs>([
    {
      locale: 'en-US',
      options: { day: 'numeric', month: 'long', year: 'numeric' },
    },
    {
      locale: 'en-US',
      options: { day: 'numeric', month: 'long', weekday: 'short' },
    },
    {
      locale: 'en-US',
      options: { day: 'numeric', month: 'numeric', year: 'numeric' },
    },
    {
      locale: 'en-GB',
      options: { day: 'numeric', month: 'long', year: 'numeric' },
    },
    {
      locale: 'en-GB',
      options: { day: 'numeric', month: 'numeric', year: 'numeric' },
    },
  ])(
    'leaves a range across two months as it is in $locale with $options',
    ({ locale, options }) => {
      const parts = toRangeParts({ locale, options });

      expect(toSameDateText({ locale, parts })).toBe(
        parts.map(({ value }) => value).join(''),
      );
    },
  );
});
