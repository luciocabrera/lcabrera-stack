import * as stylex from '@stylexjs/stylex';

import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { DetailItem, DetailsSectionProps } from './DetailsSection.types';

import { styles } from './DetailsSection.stylex';
import { getBadgeStyle } from './utils';

export const DetailsSection = <TData,>({
  columnKey,
}: DetailsSectionProps<TData>) => {
  const labels = useLabels();
  const column = useGetNormalizedColumn<TData>(columnKey);

  const { dataType, key, label, maxWidth, minWidth, sortDirection } = column;
  const { isFilterable, isSortable } = resolveColumnCapabilities(column);

  const details: DetailItem[] = [
    { label: labels.columnSettings.label, value: label },
    { isMono: true, label: labels.columnSettings.key, value: key },
    {
      label: labels.columnSettings.dataType,
      value: dataType === undefined ? '—' : labels.dataTypes[dataType],
    },
    {
      isBadge: true,
      label: labels.columnSettings.sortable,
      value: isSortable ? labels.common.yes : labels.common.no,
    },
    {
      isBadge: true,
      label: labels.columnSettings.filterable,
      value: isFilterable ? labels.common.yes : labels.common.no,
    },
    {
      isBadge: true,
      label: labels.columnSettings.sortDirection,
      value:
        sortDirection === undefined
          ? labels.common.none
          : labels.sortDirections[sortDirection],
    },
    {
      label: labels.columnSettings.minWidth,
      value: minWidth ? `${String(minWidth)}px` : '—',
    },
    {
      label: labels.columnSettings.maxWidth,
      value: maxWidth ? `${String(maxWidth)}px` : '—',
    },
  ];

  return (
    <div {...stylex.props(styles.container)}>
      {details.map((detail, index) => {
        const isLast = index === details.length - 1;
        const monoStyle = detail.isMono ? styles.mono : undefined;
        const valueElement = detail.isBadge ? (
          <span
            {...stylex.props(
              styles.badge,
              getBadgeStyle({ labels: labels.common, value: detail.value }),
            )}
          >
            {detail.value}
          </span>
        ) : (
          <span {...stylex.props(styles.value, monoStyle)}>{detail.value}</span>
        );

        return (
          <div
            key={detail.label}
            {...stylex.props(styles.item, isLast ? styles.itemLast : undefined)}
          >
            <span {...stylex.props(styles.label)}>{detail.label}</span>
            {valueElement}
          </div>
        );
      })}
    </div>
  );
};
