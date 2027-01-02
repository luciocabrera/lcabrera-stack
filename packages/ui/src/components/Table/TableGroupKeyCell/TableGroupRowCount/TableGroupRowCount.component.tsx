import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';
import * as stylex from '@stylexjs/stylex';

import { useGetTableGroupingAggregates } from '#ui/components/Table/contexts/TableConfig/grouping/selectors';
import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableGroupRowCountProps } from './TableGroupRowCount.types';

import { styles } from './TableGroupRowCount.stylex';

export const TableGroupRowCount = ({ count }: TableGroupRowCountProps) => {
  const { table } = useTranslations();
  const locale = useGetTableLocale();
  const aggregates = useGetTableGroupingAggregates();

  if (aggregates.some(({ fn }) => fn === 'count')) return;

  const number = formatNumber({
    locale,
    maximumFractionDigits: 0,
    value: count,
  });

  return (
    <span data-testid='table-group-row-count' {...stylex.props(styles.count)}>
      <span aria-hidden>({number})</span>
      <span {...stylex.props(accessibility.visuallyHidden)}>
        {table.rowCount(count)}
      </span>
    </span>
  );
};
