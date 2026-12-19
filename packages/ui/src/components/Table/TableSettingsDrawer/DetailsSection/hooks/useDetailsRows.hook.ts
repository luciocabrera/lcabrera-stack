import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';

import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import {
  useGetTableTotalLoadedRows,
  useGetTableTotalRows,
} from '#ui/components/Table/contexts/TableData/data/selectors';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { DetailsRow } from '../DetailsSection.types';

import { buildCustomMetadataRows } from '../utils/buildCustomMetadataRows.util';
import { buildIdentityRows } from '../utils/buildIdentityRows.util';
import { buildRequiredRows } from '../utils/buildRequiredRows.util';
import { buildTechnicalRows } from '../utils/buildTechnicalRows.util';
import { resolveDetailsLocale } from '../utils/resolveDetailsLocale.util';
import { useDetailsConfigMeta } from './useDetailsConfigMeta.hook';
import { useDetailsIdentityMeta } from './useDetailsIdentityMeta.hook';

export const useDetailsRows = (): readonly DetailsRow[] => {
  const labels = useLabels();
  const columns = useGetColumns();
  const totalLoadedRows = useGetTableTotalLoadedRows();
  const totalRows = useGetTableTotalRows();
  const { additionalMetadata, locale, schemaName, tableName, title } =
    useDetailsIdentityMeta();
  const config = useDetailsConfigMeta();

  const resolvedLocale = resolveDetailsLocale(locale);
  const formatInteger = (value: number) =>
    formatNumber({ locale: resolvedLocale, maximumFractionDigits: 0, value });

  return [
    ...buildRequiredRows({
      columnCount: columns.length,
      formatInteger,
      labels: labels.tableSettings,
      totalLoadedRows,
      totalRows,
    }),
    ...buildIdentityRows({
      labels: labels.tableSettings,
      schemaName,
      tableName,
      title,
    }),
    ...buildTechnicalRows({
      ...config,
      density: labels.densities[config.density],
      formatInteger,
      labels,
    }),
    ...buildCustomMetadataRows({ additionalMetadata, labels: labels.common }),
  ];
};
