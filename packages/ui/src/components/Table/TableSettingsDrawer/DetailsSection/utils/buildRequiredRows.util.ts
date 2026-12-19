import type { Labels } from '#ui/contexts/LabelsContext';

import type { DetailsRow } from '../DetailsSection.types';

type BuildRequiredRowsArgs = {
  readonly columnCount: number;
  readonly formatInteger: (value: number) => string;
  readonly labels: Labels['tableSettings'];
  readonly totalLoadedRows: number;
  readonly totalRows: number;
};

export const buildRequiredRows = ({
  columnCount,
  formatInteger,
  labels,
  totalLoadedRows,
  totalRows,
}: BuildRequiredRowsArgs): readonly DetailsRow[] => {
  return [
    {
      key: 'total-records',
      label: labels.totalRecords,
      value: formatInteger(totalRows),
    },
    {
      key: 'total-loaded',
      label: labels.totalLoaded,
      value: formatInteger(totalLoadedRows),
    },
    {
      key: 'number-of-columns',
      label: labels.numberOfColumns,
      value: formatInteger(columnCount),
    },
  ];
};
