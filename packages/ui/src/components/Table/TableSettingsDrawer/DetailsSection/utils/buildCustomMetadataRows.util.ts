import type { TableMetadataValue } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import type { DetailsRow } from '../DetailsSection.types';

import { formatMetadataLabel } from './formatMetadataLabel.util';
import { formatMetadataValue } from './formatMetadataValue.util';

type BuildCustomMetadataRowsArgs = {
  readonly additionalMetadata: Record<string, unknown> | undefined;
  readonly locale: string;
  readonly translations: Translations['common'];
};

export const buildCustomMetadataRows = ({
  additionalMetadata,
  locale,
  translations,
}: BuildCustomMetadataRowsArgs): readonly DetailsRow[] => {
  return Object.entries(additionalMetadata ?? {})
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) => ({
      key: `metadata-${key}`,
      label: formatMetadataLabel(key),
      value: formatMetadataValue({
        locale,
        translations,
        value: value as TableMetadataValue,
      }),
    }));
};
