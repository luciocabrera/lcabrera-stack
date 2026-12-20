import * as stylex from '@stylexjs/stylex';

import { FilterIcon } from '#ui/components/Icons/FilterIcon';
import {
  useGetHasColumnFilter,
  useGetNormalizedColumn,
} from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useGetTableLocale } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { TABLE_GROUP_NO_AGGREGATE_GLYPH } from '#ui/components/Table/Table.constants';
import { renderCellContent } from '#ui/components/Table/TableBodyCell/utils/renderCellContent.util';
import { toTableAggregateToken } from '#ui/components/Table/utils/tableAggregateToken.util';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableGroupAggregateProps } from './TableGroupAggregate.types';

import { tableGroupAggregateStyles } from './TableGroupAggregate.stylex';
import { TableGroupShare } from './TableGroupShare';
import { resolveAggregateDataType } from './utils/resolveAggregateDataType.util';

export const TableGroupAggregate = ({
  columnKey,
  summary,
}: TableGroupAggregateProps) => {
  const translations = useTranslations();
  const aggregate = summary.aggregates.find(
    (entry) =>
      entry.alias === columnKey || toTableAggregateToken(entry) === columnKey,
  );
  const column = useGetNormalizedColumn<Record<string, unknown>>(columnKey);
  const hasColumnFilter = useGetHasColumnFilter(
    aggregate?.columnKey ?? columnKey,
  );
  const locale = useGetTableLocale();

  if (aggregate === undefined) {
    return (
      <span
        {...stylex.props(tableGroupAggregateStyles.absent)}
        data-testid='table-group-aggregate-absent'
      >
        <span aria-hidden='true'>{TABLE_GROUP_NO_AGGREGATE_GLYPH}</span>
        <span {...stylex.props(accessibility.visuallyHidden)}>
          {translations.grouping.noAggregate}
        </span>
      </span>
    );
  }

  return (
    <span {...stylex.props(tableGroupAggregateStyles.container)}>
      <span {...stylex.props(tableGroupAggregateStyles.measure)}>
        <span {...stylex.props(tableGroupAggregateStyles.value)}>
          {renderCellContent({
            dataType:
              column?.dataType ??
              resolveAggregateDataType({
                columnDataType: undefined,
                fn: aggregate.fn,
              }),
            format: column?.format,
            label: column?.label,
            locale,
            value: aggregate.value,
          })}
        </span>
        <TableGroupShare
          columnKey={aggregate.columnKey}
          fn={aggregate.fn}
          value={aggregate.value}
        />
      </span>
      {hasColumnFilter && (
        <span
          {...stylex.props(tableGroupAggregateStyles.filterIndicator)}
          data-testid='table-group-aggregate-filtered'
          title={translations.grouping.filteredAggregate}
        >
          <FilterIcon size={12} />
          <span {...stylex.props(accessibility.visuallyHidden)}>
            {translations.grouping.filteredAggregate}
          </span>
        </span>
      )}
    </span>
  );
};
