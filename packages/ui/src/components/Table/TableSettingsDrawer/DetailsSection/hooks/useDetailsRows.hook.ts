import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';

import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import {
  useGetTableTotalLoadedRows,
  useGetTableTotalRows,
} from '#ui/components/Table/contexts/TableData/data/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { DetailsRow } from '../DetailsSection.types';

import { buildCustomMetadataRows } from '../utils/buildCustomMetadataRows.util';
import { buildIdentityRows } from '../utils/buildIdentityRows.util';
import { buildRequiredRows } from '../utils/buildRequiredRows.util';
import { buildTechnicalRows } from '../utils/buildTechnicalRows.util';
import { resolveDetailsLocale } from '../utils/resolveDetailsLocale.util';
import { useDetailsConfigMeta } from './useDetailsConfigMeta.hook';
import { useDetailsIdentityMeta } from './useDetailsIdentityMeta.hook';

export const useDetailsRows = (): readonly DetailsRow[] => {
  const translations = useTranslations();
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
      totalLoadedRows,
      totalRows,
      translations: translations.tableSettings,
    }),
    ...buildIdentityRows({
      schemaName,
      tableName,
      title,
      translations: translations.tableSettings,
    }),
    ...buildTechnicalRows({
      ...config,
      density: translations.densities[config.density],
      formatInteger,
      translations,
    }),
    ...buildCustomMetadataRows({
      additionalMetadata,
      translations: translations.common,
    }),
  ];
};
