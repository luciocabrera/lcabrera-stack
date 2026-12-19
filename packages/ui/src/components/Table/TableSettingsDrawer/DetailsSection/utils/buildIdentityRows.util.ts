import type { Translations } from '#ui/contexts/TranslationsContext';

import type { DetailsRow } from '../DetailsSection.types';

type BuildIdentityRowsArgs = {
  readonly schemaName?: string;
  readonly tableName?: string;
  readonly title?: string;
  readonly translations: Translations['tableSettings'];
};

export const buildIdentityRows = ({
  schemaName,
  tableName,
  title,
  translations,
}: BuildIdentityRowsArgs): readonly DetailsRow[] => {
  const candidates: readonly (DetailsRow | undefined)[] = [
    title
      ? { key: 'title', label: translations.titleRow, value: title }
      : undefined,
    tableName
      ? { key: 'table-name', label: translations.tableName, value: tableName }
      : undefined,
    schemaName
      ? {
          key: 'schema-name',
          label: translations.schemaName,
          value: schemaName,
        }
      : undefined,
  ];

  return candidates.filter((row): row is DetailsRow => row !== undefined);
};
