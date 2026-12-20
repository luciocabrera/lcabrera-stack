import * as stylex from '@stylexjs/stylex';

import { useGetNormalizedColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { resolveColumnCapabilities } from '#ui/components/Table/utils/resolveColumnCapabilities.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { DetailItem, DetailsSectionProps } from './DetailsSection.types';

import { styles } from './DetailsSection.stylex';
import { getBadgeStyle } from './utils';

export const DetailsSection = <TData,>({
  columnKey,
}: DetailsSectionProps<TData>) => {
  const translations = useTranslations();
  const column = useGetNormalizedColumn<TData>(columnKey);

  const { dataType, key, label, maxWidth, minWidth, sortDirection } = column;
  const { isFilterable, isSortable } = resolveColumnCapabilities(column);

  const details: DetailItem[] = [
    { label: translations.columnSettings.label, value: label },
    { isMono: true, label: translations.columnSettings.key, value: key },
    {
      label: translations.columnSettings.dataType,
      value: dataType === undefined ? '—' : translations.dataTypes[dataType],
    },
    {
      isBadge: true,
      label: translations.columnSettings.sortable,
      value: isSortable ? translations.common.yes : translations.common.no,
    },
    {
      isBadge: true,
      label: translations.columnSettings.filterable,
      value: isFilterable ? translations.common.yes : translations.common.no,
    },
    {
      isBadge: true,
      label: translations.columnSettings.sortDirection,
      value:
        sortDirection === undefined
          ? translations.common.none
          : translations.sortDirections[sortDirection],
    },
    {
      label: translations.columnSettings.minWidth,
      value: minWidth ? `${String(minWidth)}px` : '—',
    },
    {
      label: translations.columnSettings.maxWidth,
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
              getBadgeStyle({
                translations: translations.common,
                value: detail.value,
              }),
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
