import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { TableGroupKeyPeriod } from '#ui/components/Table/TableGroupKeyCell/TableGroupKeyCell.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { formatGroupKeyPeriodLabel } from './formatGroupKeyPeriodLabel.util';

type LabelCase = Partial<Pick<TableGroupKeyPeriod, 'format'>> &
  Pick<TableGroupKeyPeriod, 'locale' | 'period'> & {
    readonly expected: string;
    readonly key: string;
    readonly quarter?: typeof DEFAULT_TRANSLATIONS.grouping.periodQuarter;
  };

const ORDINAL_QUARTER: LabelCase['quarter'] = ({ quarter, year }) =>
  `${quarter}.º trimestre de ${year}`;

const CASES: readonly LabelCase[] = [
  {
    expected: 'Friday, 25 December 2026',
    key: '2026-12-25',
    locale: 'en-GB',
    period: 'day',
  },
  {
    expected: 'viernes, 25 de diciembre de 2026',
    key: '2026-12-25',
    locale: 'es-ES',
    period: 'day',
  },
  {
    expected: 'Thursday, 1 January 2026',
    key: '2026-01-01',
    locale: 'en-GB',
    period: 'day',
  },
  {
    expected: '25 Dec 2026',
    format: { preset: 'medium' },
    key: '2026-12-25',
    locale: 'en-GB',
    period: 'day',
  },
  {
    expected: 'January 2026',
    key: '2026-01',
    locale: 'en-GB',
    period: 'month',
  },
  {
    expected: 'diciembre de 2026',
    key: '2026-12',
    locale: 'es-ES',
    period: 'month',
  },
  {
    expected: 'diciembre de 2026',
    format: { locale: 'es-ES' },
    key: '2026-12',
    locale: 'en-GB',
    period: 'month',
  },
  {
    expected: 'December 2026',
    format: { locale: 'not a locale' },
    key: '2026-12',
    locale: 'en-GB',
    period: 'month',
  },
  { expected: 'Q1 2026', key: '2026-Q1', locale: 'en-GB', period: 'quarter' },
  { expected: 'Q4 2026', key: '2026-Q4', locale: 'en-GB', period: 'quarter' },
  {
    expected: 'Q٤ ٢٠٢٦',
    key: '2026-Q4',
    locale: 'ar-EG',
    period: 'quarter',
  },
  {
    expected: '2.º trimestre de 2026',
    key: '2026-Q2',
    locale: 'es-ES',
    period: 'quarter',
    quarter: ORDINAL_QUARTER,
  },
  { expected: '2026', key: '2026', locale: 'en-GB', period: 'year' },
  { expected: '2026年', key: '2026', locale: 'ja-JP', period: 'year' },
  { expected: '2026-12', key: '2026-12', locale: 'en-GB', period: 'day' },
];

describe.each(['America/Los_Angeles', 'Asia/Tokyo'])(
  'formatGroupKeyPeriodLabel with the runtime in %s',
  (zone) => {
    beforeEach(() => {
      vi.stubEnv('TZ', zone);
    });

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it('runs where the start of a UTC day is another local time', () => {
      expect(new Date('2026-01-01T00:00:00.000Z').getTimezoneOffset()).not.toBe(
        0,
      );
    });

    it.each(CASES)(
      'shows $key as $expected for a $period in $locale',
      ({
        expected,
        format,
        key,
        locale,
        period,
        quarter = DEFAULT_TRANSLATIONS.grouping.periodQuarter,
      }) => {
        expect(
          formatGroupKeyPeriodLabel({ format, key, locale, period, quarter }),
        ).toBe(expected);
      },
    );
  },
);
