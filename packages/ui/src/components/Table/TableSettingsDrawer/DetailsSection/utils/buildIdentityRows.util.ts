import type { Labels } from '#ui/contexts/LabelsContext';

import type { DetailsRow } from '../DetailsSection.types';

type BuildIdentityRowsArgs = {
  readonly labels: Labels['tableSettings'];
  readonly schemaName?: string;
  readonly tableName?: string;
  readonly title?: string;
};

export const buildIdentityRows = ({
  labels,
  schemaName,
  tableName,
  title,
}: BuildIdentityRowsArgs): readonly DetailsRow[] => {
  const candidates: readonly (DetailsRow | undefined)[] = [
    title ? { key: 'title', label: labels.titleRow, value: title } : undefined,
    tableName
      ? { key: 'table-name', label: labels.tableName, value: tableName }
      : undefined,
    schemaName
      ? { key: 'schema-name', label: labels.schemaName, value: schemaName }
      : undefined,
  ];

  return candidates.filter((row): row is DetailsRow => row !== undefined);
};
