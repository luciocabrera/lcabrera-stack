import type { DateFormatOptions } from '@lcabrera/utils/formatters/formatters.types';

import { formatDate } from '@lcabrera/utils/formatters/format-date.util';
import { describe, expect, it } from 'vite-plus/test';

import { toAxisHeaderLabel } from './toAxisHeaderLabel.util';

const toLabel = (format: DateFormatOptions) =>
  toAxisHeaderLabel({
    format,
    locale: 'es',
    value: new Date('2026-01-01T00:30:00Z'),
  });

describe('toAxisHeaderLabel', () => {
  it('renders a string value as itself', () => {
    expect(toAxisHeaderLabel({ value: 'Pending' })).toBe('Pending');
  });

  it('renders SQL NULL as an empty header', () => {
    expect(toAxisHeaderLabel({ value: undefined })).toBe('');
  });

  it('renders a driver null as an empty header', () => {
    expect(toAxisHeaderLabel({ value: null })).toBe('');
  });

  it('renders a number as decimal text', () => {
    expect(toAxisHeaderLabel({ locale: 'es', value: 2022 })).toBe('2022');
  });

  it('renders a Date with the date-cell formatter rather than a blank header', () => {
    const value = new Date('2026-03-15T00:00:00.000Z');

    expect(toAxisHeaderLabel({ value })).toBe(formatDate({ value }));
    expect(toAxisHeaderLabel({ value })).not.toBe('');
  });

  it('writes a Date in the locale it is given', () => {
    expect(
      toAxisHeaderLabel({
        locale: 'es',
        value: new Date('2026-03-15T12:00:00'),
      }),
    ).toBe('15 mar 2026');
  });

  it('writes a Date as a cell of the axis column does', () => {
    expect(
      toLabel({ preset: 'long', timeStyle: 'short', timeZone: 'UTC' }),
    ).toBe('1 de enero de 2026 a las 0:30');
    expect(toLabel({ locale: 'en-US', timeZone: 'America/New_York' })).toBe(
      'Dec 31, 2025',
    );
  });
});
