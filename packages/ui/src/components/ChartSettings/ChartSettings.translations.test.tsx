// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { Heatmap } from '#ui/components/Heatmap/Heatmap.component';
import { LineChart } from '#ui/components/LineChart/LineChart.component';
import { TrendSparkline } from '#ui/components/TrendSparkline/TrendSparkline.component';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { listUnmarkedTexts } from '#ui/utils/tests/listUnmarkedTexts.util';
import { markTranslations } from '#ui/utils/tests/markTranslations.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { openChartSettingsByName } from './ChartSettings.fixtures';

const dialogMocksRef = { current: { restore: () => {} } };

beforeEach(() => {
  dialogMocksRef.current = mockDialogElement(false);
});

afterEach(() => {
  cleanup();
  dialogMocksRef.current.restore();
});

const LINE = [
  {
    id: 'a',
    label: '1',
    points: [
      { x: 0, y: Number.NaN },
      { x: 1, y: 2 },
    ],
  },
  { id: 'b', label: '2', points: [{ x: 0, y: 3 }] },
];

describe('chart translations', () => {
  it.each([
    {
      chart: (
        <LineChart
          hasDataTable
          markers={[{ label: '3', x: 0 }]}
          series={LINE}
          title='7'
        />
      ),
      name: 'line chart',
    },
    {
      chart: (
        <Heatmap
          cells={[]}
          columns={[{ key: 'c', label: '1' }]}
          hasDataTable
          legend={[{ label: '4' }]}
          rows={[{ key: 'r', label: '2' }]}
          title='7'
        />
      ),
      name: 'heatmap',
    },
    {
      chart: <TrendSparkline label='7' points={[{ value: 1 }, { value: 2 }]} />,
      name: 'sparkline',
    },
  ])('takes every text of the $name from the translations', ({ chart }) => {
    const { baseElement } = render(
      <TranslationsProvider translations={markTranslations()}>
        {chart}
      </TranslationsProvider>,
    );

    openChartSettingsByName('«Settings for 7»');

    expect(screen.getByTestId('side-panel').getAttribute('aria-label')).toBe(
      '«Settings for 7»',
    );
    expect(listUnmarkedTexts(baseElement)).toStrictEqual([]);
  });
});
