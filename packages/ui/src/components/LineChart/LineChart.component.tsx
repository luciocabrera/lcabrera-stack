import { ChartSettings } from '#ui/components/ChartSettings/ChartSettings.component';
import { CHART_DEFAULT_DENSITY } from '#ui/components/ChartSettings/ChartSettings.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { LineChartProps } from './LineChart.types';

import { LineChartFigure } from './LineChartFigure/LineChartFigure.component';
import { getLineChartInitialSettings } from './utils/getLineChartInitialSettings.util';

export const LineChart = ({
  density = CHART_DEFAULT_DENSITY,
  features,
  hasMarkerLabels = true,
  points,
  ...props
}: LineChartProps) => {
  const { charts } = useTranslations();
  const initialSettings = getLineChartInitialSettings({
    density,
    hasMarkerLabels,
    markers: props.markers,
    points,
    series: props.series,
    yAxis: props.yAxis,
  });

  if (features?.settings === false) {
    return (
      <LineChartFigure
        {...props}
        hasMarkerLabels={hasMarkerLabels}
        settings={initialSettings}
      />
    );
  }

  return (
    <ChartSettings
      initialSettings={initialSettings}
      label={charts.settings(props.title)}
      renderChart={(settings) => (
        <LineChartFigure
          {...props}
          hasMarkerLabels={hasMarkerLabels}
          settings={settings}
        />
      )}
    />
  );
};
