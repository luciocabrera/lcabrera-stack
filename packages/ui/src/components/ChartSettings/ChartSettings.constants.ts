import type { LineChartPointsMode } from '#ui/components/LineChart/LineChart.types';

import type { ChartDensity, ChartToggleKey } from './ChartSettings.types';

export const CHART_DEFAULT_DENSITY = 'compact' satisfies ChartDensity;

export const CHART_DENSITY_SCALE: Readonly<Record<ChartDensity, number>> = {
  comfortable: 1.375,
  compact: 1,
  dense: 0.625,
  spacious: 1.75,
};

export const CHART_POINTS_MODES: readonly LineChartPointsMode[] = [
  'auto',
  'always',
  'never',
];

export const CHART_AXIS_LABEL_STEPS = ['1', '2', '5'] as const;

export const CHART_TICK_COUNTS = ['3', '5', '8'] as const;

export const CHART_TOGGLE_KEYS: readonly ChartToggleKey[] = [
  'hasLegend',
  'isDataTableVisible',
  'hasMarkerLabels',
  'isConnected',
];
