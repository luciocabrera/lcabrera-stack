import type { RadioOption } from '#ui/components/RadioOptionGroup';
import type { TableDensity } from '#ui/components/Table/Table.types';

import {
  TABLE_DENSITY_LABELS,
  TABLE_DENSITY_LEVELS,
  TABLE_DENSITY_SCALE,
} from '#ui/components/Table/Table.constants';
import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

export const SAME_AS_ROWS_PREFERENCE = 'same-as-rows';

const toDensityLevelOptions = (
  describeHeight?: (pixels: number) => string,
): readonly RadioOption<TableDensity>[] =>
  TABLE_DENSITY_LEVELS.map((value) => ({
    ...(describeHeight !== undefined && {
      description: describeHeight(TABLE_DENSITY_SCALE[value].rowHeight),
    }),
    label: TABLE_DENSITY_LABELS[value],
    value,
  }));

export const TABLE_DENSITY_PREFERENCE_OPTIONS = toDensityLevelOptions(
  DEFAULT_LABELS.tableSettings.densityRowsHeight,
);

export const TABLE_HEADER_DENSITY_PREFERENCE_OPTIONS: readonly RadioOption<
  TableDensity | typeof SAME_AS_ROWS_PREFERENCE
>[] = [
  {
    description: 'The column header row takes the same height as the rows.',
    label: 'Same as rows',
    value: SAME_AS_ROWS_PREFERENCE,
  },
  ...toDensityLevelOptions(DEFAULT_LABELS.tableSettings.densityHeadersHeight),
];

export const TABLE_TITLE_DENSITY_PREFERENCE_OPTIONS: readonly RadioOption<
  TableDensity | typeof SAME_AS_ROWS_PREFERENCE
>[] = [
  {
    description: 'The title bar follows the row density.',
    label: 'Same as rows',
    value: SAME_AS_ROWS_PREFERENCE,
  },
  ...toDensityLevelOptions(),
];
