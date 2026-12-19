import type { Labels } from '#ui/contexts/LabelsContext';

import type { DetailsRow } from '../DetailsSection.types';

import { formatMetadataValue } from './formatMetadataValue.util';

type BuildTechnicalRowsArgs = {
  readonly density: string;
  readonly enablePrefetch: boolean;
  readonly formatInteger: (value: number) => string;
  readonly initialPageSize: number;
  readonly isBordered: boolean;
  readonly isStriped: boolean;
  readonly labels: Pick<Labels, 'common' | 'tableSettings'>;
  readonly loadMorePageSize: number;
  readonly overscan: number;
  readonly persistenceKey: string;
  readonly rowHeight: number;
  readonly threshold: number;
};

export const buildTechnicalRows = ({
  density,
  enablePrefetch,
  formatInteger,
  initialPageSize,
  isBordered,
  isStriped,
  labels: { common, tableSettings },
  loadMorePageSize,
  overscan,
  persistenceKey,
  rowHeight,
  threshold,
}: BuildTechnicalRowsArgs): readonly DetailsRow[] => {
  const rows: readonly DetailsRow[] = [
    { key: 'density', label: tableSettings.density, value: density },
    {
      key: 'is-bordered',
      label: tableSettings.bordered,
      value: formatMetadataValue({ labels: common, value: isBordered }),
    },
    {
      key: 'is-striped',
      label: tableSettings.striped,
      value: formatMetadataValue({ labels: common, value: isStriped }),
    },
    {
      key: 'enable-prefetch',
      label: tableSettings.prefetchEnabled,
      value: formatMetadataValue({ labels: common, value: enablePrefetch }),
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
