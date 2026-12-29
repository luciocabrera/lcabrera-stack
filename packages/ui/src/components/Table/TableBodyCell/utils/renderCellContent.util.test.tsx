// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const formatCurrencyMock = vi.hoisted(() => vi.fn());
const formatDateMock = vi.hoisted(() => vi.fn());
const formatNumberMock = vi.hoisted(() => vi.fn());

vi.mock('@lcabrera/utils/formatters/format-currency.util', () => ({
  formatCurrency: formatCurrencyMock,
}));
vi.mock('@lcabrera/utils/formatters/format-date.util', () => ({
  formatDate: formatDateMock,
}));
vi.mock('@lcabrera/utils/formatters/format-number.util', () => ({
  formatNumber: formatNumberMock,
}));

import { renderCellContent } from './renderCellContent.util';

describe('renderCellContent', () => {
  beforeEach(() => {
    formatCurrencyMock.mockReset();
    formatDateMock.mockReset();
    formatNumberMock.mockReset();
  });

  it('renders a boolean value using TableCheckDisplay', () => {
    render(
      renderCellContent({
        dataType: 'boolean',
        label: 'Enabled',
        value: true,
      }),
    );

    const checkbox = screen.getByRole('checkbox', {
      name: 'Enabled: Yes',
    });

    expect(checkbox).toBeTruthy();
  });

  it('formats currency when value is numeric-like', () => {
    formatCurrencyMock.mockReturnValue('USD 42.00');

    const content = renderCellContent({
      dataType: 'currency',
      format: {
        currency: {
          currency: 'USD',
          locale: 'en-US',
        },
      },
      value: '42',
    });

    expect(content).toBe('USD 42.00');
    expect(formatCurrencyMock).toHaveBeenCalledWith({
      currency: 'USD',
      locale: 'en-US',
      value: 42,
    });
  });

  it('falls back to stringified value when currency cannot be parsed', () => {
    const content = renderCellContent({
      dataType: 'currency',
      value: { amount: 'NaN' },
    });

    expect(content).toBe('{"amount":"NaN"}');
    expect(formatCurrencyMock).not.toHaveBeenCalled();
  });

  it('falls back to the same text for every value the number columns cannot parse', () => {
    const date = new Date('2024-01-02T00:00:00.000Z');
    const fallbacks = (['currency', 'number'] as const).flatMap((dataType) =>
      [null, undefined, date, true, 7n].map((value) =>
        renderCellContent({ dataType, value }),
      ),
    );

    expect(fallbacks).toStrictEqual([
      '',
      '',
      JSON.stringify(date),
      'true',
      '7',
      '',
      '',
      JSON.stringify(date),
      'true',
      '7',
    ]);
  });

  it('writes a number that is not one as its text', () => {
    expect(renderCellContent({ dataType: 'number', value: Number.NaN })).toBe(
      'NaN',
    );
  });

  it('renders blank currency and number cells as empty instead of zero', () => {
    const rendered = [
      renderCellContent({ dataType: 'currency', value: '' }),
      renderCellContent({ dataType: 'number', value: '' }),
    ];

    expect(rendered).toEqual(['', '']);
    expect(formatCurrencyMock).not.toHaveBeenCalled();
    expect(formatNumberMock).not.toHaveBeenCalled();
  });

  it('does not coerce a whitespace-only value to zero, matching text cells', () => {
    const whitespace = ' '.repeat(3);

    const rendered = [
      renderCellContent({ dataType: 'currency', value: whitespace }),
      renderCellContent({ dataType: 'number', value: whitespace }),
    ];

    expect(rendered).toEqual([whitespace, whitespace]);
    expect(formatCurrencyMock).not.toHaveBeenCalled();
    expect(formatNumberMock).not.toHaveBeenCalled();
  });

  it('still formats a real zero', () => {
    formatNumberMock.mockReturnValue('0');

    const content = renderCellContent({
      dataType: 'number',
      value: 0,
    });

    expect(content).toBe('0');
    expect(formatNumberMock).toHaveBeenCalledWith({
      locale: 'en-US',
      maximumFractionDigits: undefined,
      minimumFractionDigits: undefined,
      value: 0,
    });
  });

  it('formats dates using provided locale and preset', () => {
    formatDateMock.mockReturnValue('01/02/2026');

    const content = renderCellContent({
      dataType: 'date',
      format: {
        date: {
          locale: 'en-GB',
          preset: 'short',
        },
      },
      value: '2026-02-01',
    });

    expect(content).toBe('01/02/2026');
    expect(formatDateMock).toHaveBeenCalledWith({
      locale: 'en-GB',
      preset: 'short',
      value: '2026-02-01',
    });
  });

  it('passes every date option of the column on', () => {
    renderCellContent({
      dataType: 'date',
      format: {
        date: {
          locale: 'en-GB',
          preset: 'long',
          timeStyle: 'short',
          timeZone: 'UTC',
        },
      },
      locale: 'de',
      value: '2026-01-01T00:30:00Z',
    });

    expect(formatDateMock).toHaveBeenCalledExactlyOnceWith({
      locale: 'en-GB',
      preset: 'long',
      timeStyle: 'short',
      timeZone: 'UTC',
      value: '2026-01-01T00:30:00Z',
    });
  });

  it('passes no date option on when the column sets none', () => {
    renderCellContent({ dataType: 'date', value: '2026-02-01' });

    expect(formatDateMock).toHaveBeenCalledExactlyOnceWith({
      locale: 'en-US',
      value: '2026-02-01',
    });
  });

  it('formats numbers when parse succeeds and stringifies when it fails', () => {
    formatNumberMock.mockReturnValue('1,234.5');

    const formatted = renderCellContent({
      dataType: 'number',
      format: {
        number: {
          maximumFractionDigits: 2,
          minimumFractionDigits: 1,
        },
      },
      value: '1234.5',
    });
    const fallback = renderCellContent({
      dataType: 'number',
      value: Symbol('invalid-number'),
    });

    expect(formatted).toBe('1,234.5');
    expect(fallback).toBe('');
    expect(formatNumberMock).toHaveBeenCalledWith({
      locale: 'en-US',
      maximumFractionDigits: 2,
      minimumFractionDigits: 1,
      value: 1234.5,
    });
  });

  it('passes the grouping of the column on', () => {
    renderCellContent({
      dataType: 'number',
      format: { number: { useGrouping: false } },
      value: 1179,
    });

    expect(formatNumberMock).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ useGrouping: false, value: 1179 }),
    );
  });

  it.each([
    { dataType: 'currency', formatMock: formatCurrencyMock },
    { dataType: 'date', formatMock: formatDateMock },
    { dataType: 'number', formatMock: formatNumberMock },
  ] as const)(
    "writes a $dataType in the table's locale when the column names an unusable one",
    ({ dataType, formatMock }) => {
      renderCellContent({
        dataType,
        format: { [dataType]: { locale: 'not a locale' } },
        locale: 'de',
        value: '1234.5',
      });

      expect(formatMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ locale: 'de' }),
      );
    },
  );

  it('returns only raw strings for fallback data type handling', () => {
    expect(
      renderCellContent({
        dataType: 'string',
        value: 'Status',
      }),
    ).toBe('Status');
    expect(
      renderCellContent({
        dataType: 'string',
        value: 42,
      }),
    ).toBe('');
  });
});
