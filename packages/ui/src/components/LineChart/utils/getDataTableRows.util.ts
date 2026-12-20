import { isFiniteChartValue } from '@lcabrera/utils/chart/is-finite-chart-value.util';
import { isFiniteNumber } from '@lcabrera/utils/guards/is-finite-number.util';

import type {
  LineChartFormatters,
  LineSeries,
} from '#ui/components/LineChart/LineChart.types';

type GetDataTableRowsArgs = {
  readonly formatters: LineChartFormatters;
  readonly missingValue: string;
  readonly series: readonly LineSeries[];
};

export const getDataTableRows = ({
  formatters,
  missingValue,
  series,
}: GetDataTableRowsArgs) =>
  series.flatMap(({ id, label, points }) =>
    points.map((point, index) => ({
      key: `${id}-${String(index)}`,
      series: label,
      to: point.to,
      x: isFiniteChartValue(point.x) ? formatters.x(point.x) : missingValue,
      y: isFiniteNumber(point.y) ? formatters.y(point.y) : missingValue,
    })),
  );
