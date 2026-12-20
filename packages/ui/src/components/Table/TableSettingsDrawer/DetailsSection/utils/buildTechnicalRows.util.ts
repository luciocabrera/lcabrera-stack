import type { Translations } from '#ui/contexts/TranslationsContext';

import type { DetailsRow } from '../DetailsSection.types';

import { formatMetadataValue } from './formatMetadataValue.util';

type BuildTechnicalRowsArgs = {
  readonly density: string;
  readonly enablePrefetch: boolean;
  readonly formatInteger: (value: number) => string;
  readonly hasColumnLines: boolean;
  readonly initialPageSize: number;
  readonly isBordered: boolean;
  readonly isStriped: boolean;
  readonly loadMorePageSize: number;
  readonly locale: string;
  readonly overscan: number;
  readonly persistenceKey: string;
  readonly rowHeight: number;
  readonly threshold: number;
  readonly translations: Pick<Translations, 'common' | 'tableSettings'>;
};

export const buildTechnicalRows = ({
  density,
  enablePrefetch,
  formatInteger,
  hasColumnLines,
  initialPageSize,
  isBordered,
  isStriped,
  loadMorePageSize,
  locale,
  overscan,
  persistenceKey,
  rowHeight,
  threshold,
  translations: { common, tableSettings },
}: BuildTechnicalRowsArgs): readonly DetailsRow[] => {
  const rows: readonly DetailsRow[] = [
    { key: 'density', label: tableSettings.density, value: density },
    {
      key: 'is-bordered',
      label: tableSettings.bordered,
      value: formatMetadataValue({
        locale,
        translations: common,
        value: isBordered,
      }),
    },
    {
      key: 'is-striped',
      label: tableSettings.striped,
      value: formatMetadataValue({
        locale,
        translations: common,
        value: isStriped,
      }),
    },
    {
      key: 'has-column-lines',
      label: tableSettings.columnLines,
      value: formatMetadataValue({
        locale,
        translations: common,
        value: hasColumnLines,
      }),
    },
    {
      key: 'enable-prefetch',
      label: tableSettings.prefetchEnabled,
      value: formatMetadataValue({
        locale,
        translations: common,
        value: enablePrefetch,
      }),
    },
    {
      key: 'initial-page-size',
      label: tableSettings.initialPageSize,
      value: formatInteger(initialPageSize),
    },
    {
      key: 'load-more-page-size',
      label: tableSettings.loadMorePageSize,
      value: formatInteger(loadMorePageSize),
    },
    {
      key: 'row-height',
      label: tableSettings.rowHeight,
      value: formatInteger(rowHeight),
    },
    {
      key: 'overscan',
      label: tableSettings.overscan,
      value: formatInteger(overscan),
    },
    {
      key: 'threshold',
      label: tableSettings.threshold,
      value: formatInteger(threshold),
    },
    {
      key: 'persistence-key',
      label: tableSettings.persistenceKey,
      value: persistenceKey,
    },
  ];

  return rows.filter((row) => row.value !== '');
};
