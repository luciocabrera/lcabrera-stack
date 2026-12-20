import type {
  ChartX,
  LineChartProps,
} from '#ui/components/LineChart/LineChart.types';

import { formatChartValue } from './formatChartValue.util';

type GetLineChartFormattersArgs = Pick<LineChartProps, 'xAxis' | 'yAxis'> & {
  readonly locale: string | undefined;
};

export const getLineChartFormatters = ({
  locale,
  xAxis,
  yAxis,
}: GetLineChartFormattersArgs) => {
  const format = (value: ChartX) => formatChartValue({ locale, value });

  return { x: xAxis?.format ?? format, y: yAxis?.format ?? format };
};
