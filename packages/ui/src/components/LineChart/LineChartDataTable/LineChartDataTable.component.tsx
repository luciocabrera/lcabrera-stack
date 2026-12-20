import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';

import { chartDataTableStyles } from '#ui/components/ChartSettings/chartDataTable.stylex';
import { getDataTableRows } from '#ui/components/LineChart/utils/getDataTableRows.util';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { LineChartDataTableProps } from './LineChartDataTable.types';

export const LineChartDataTable = ({
  formatters,
  isVisible,
  series,
  title,
  xLabel,
  yLabel,
}: LineChartDataTableProps) => {
  const { charts } = useTranslations();
  const cell = stylex.props(isVisible && chartDataTableStyles.cell);

  return (
    <table
      {...stylex.props(
        isVisible ? chartDataTableStyles.table : accessibility.visuallyHidden,
      )}
    >
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope='col' {...cell}>
            {charts.series}
          </th>
          <th scope='col' {...cell}>
            {xLabel ?? charts.x}
          </th>
          <th scope='col' {...cell}>
            {yLabel ?? charts.y}
          </th>
        </tr>
      </thead>
      <tbody>
        {getDataTableRows({
          formatters,
          missingValue: charts.missingValue,
          series,
        }).map((row) => (
          <tr key={row.key}>
            <th scope='row' {...cell}>
              {row.series}
            </th>
            <td {...cell}>{row.x}</td>
            <td {...cell}>
              {row.to === undefined ? row.y : <Link to={row.to}>{row.y}</Link>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
