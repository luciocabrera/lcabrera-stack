// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { TrendSparkline } from '#ui/components/TrendSparkline';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import { LineChart } from './LineChart.component';

const series = [
  {
    id: 'rate',
    label: 'Rate',
    points: [{ x: new Date('2026-03-21T00:00:00Z'), y: 1234.5 }],
  },
];

const renderCharts = (locale?: string) =>
  render(
    <TranslationsProvider locale={locale}>
      <LineChart
        features={{ settings: false }}
        hasDataTable
        series={series}
        title='Rate'
      />
      <TrendSparkline
        features={{ settings: false }}
        label='Trend'
        points={[{ value: 0.5 }, { value: 0.25 }]}
      />
    </TranslationsProvider>,
  );

afterEach(cleanup);

describe('charts in the locale of the app', () => {
  it.each([
    { expected: ['2026-03-21', '1234.5', '0.25'], locale: undefined },
    { expected: ['21. März 2026', '1.234,5', '0,25'], locale: 'de' },
  ])('writes $expected in $locale', ({ expected, locale }) => {
    const { container } = renderCharts(locale);
    const cells = screen.getAllByRole('cell').map((cell) => cell.textContent);
    const [, dot] = container.querySelectorAll(':scope circle title');

    expect([...cells, dot?.textContent]).toStrictEqual(expected);
  });
});
