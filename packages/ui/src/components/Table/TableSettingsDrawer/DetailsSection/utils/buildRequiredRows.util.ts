import type { Translations } from '#ui/contexts/TranslationsContext';

import type { DetailsRow } from '../DetailsSection.types';

type BuildRequiredRowsArgs = {
  readonly columnCount: number;
  readonly formatInteger: (value: number) => string;
  readonly totalLoadedRows: number;
  readonly totalRows: number;
  readonly translations: Translations['tableSettings'];
};

export const buildRequiredRows = ({
  columnCount,
  formatInteger,
  totalLoadedRows,
  totalRows,
  translations,
}: BuildRequiredRowsArgs): readonly DetailsRow[] => {
  return [
    {
      key: 'total-records',
      label: translations.totalRecords,
      value: formatInteger(totalRows),
    },
    {
      key: 'total-loaded',
      label: translations.totalLoaded,
      value: formatInteger(totalLoadedRows),
    },
    {
      key: 'number-of-columns',
      label: translations.numberOfColumns,
      value: formatInteger(columnCount),
    },
  ];
};
