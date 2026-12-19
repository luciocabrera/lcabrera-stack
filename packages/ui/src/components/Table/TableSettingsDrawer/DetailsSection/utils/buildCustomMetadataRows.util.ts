import type { TableMetadataValue } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

import type { DetailsRow } from '../DetailsSection.types';

import { formatMetadataLabel } from './formatMetadataLabel.util';
import { formatMetadataValue } from './formatMetadataValue.util';

type BuildCustomMetadataRowsArgs = {
  readonly additionalMetadata: Record<string, unknown> | undefined;
  readonly labels: Labels['common'];
};

export const buildCustomMetadataRows = ({
  additionalMetadata,
  labels,
}: BuildCustomMetadataRowsArgs): readonly DetailsRow[] => {
  return Object.entries(additionalMetadata ?? {})
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) => ({
      key: `metadata-${key}`,
      label: formatMetadataLabel(key),
      value: formatMetadataValue({
        labels,
        value: value as TableMetadataValue,
      }),
    }));
};
