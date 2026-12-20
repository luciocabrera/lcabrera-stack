import { ChartSettings } from '#ui/components/ChartSettings/ChartSettings.component';
import { CHART_DEFAULT_DENSITY } from '#ui/components/ChartSettings/ChartSettings.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TrendSparklineProps } from './TrendSparkline.types';

import { TrendSparklineFigure } from './TrendSparklineFigure/TrendSparklineFigure.component';

export const TrendSparkline = ({
  density = CHART_DEFAULT_DENSITY,
  features,
  ...props
}: TrendSparklineProps) => {
  const { charts } = useTranslations();
  const initialSettings = {
    density,
    isConnected:
      props.points === undefined ? undefined : (props.isConnected ?? true),
  };

  if (features?.settings === false) {
    return <TrendSparklineFigure {...props} settings={initialSettings} />;
  }

  return (
    <ChartSettings
      initialSettings={initialSettings}
      label={charts.settings(props.label)}
      layout='inline'
      renderChart={(settings) => (
        <TrendSparklineFigure {...props} settings={settings} />
      )}
    />
  );
};
