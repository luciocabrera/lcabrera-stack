import type { Translations } from '#ui/contexts/TranslationsContext';

import {
  TABLE_DENSITY_LEVELS,
  TABLE_DENSITY_SCALE,
} from '#ui/components/Table/Table.constants';

type ToDensityOptionsArgs = {
  readonly describeHeight?: (pixels: number) => string;
  readonly translations: Translations['densities'];
};

export const toDensityOptions = ({
  describeHeight,
  translations,
}: ToDensityOptionsArgs) =>
  TABLE_DENSITY_LEVELS.map((value) => ({
    ...(describeHeight !== undefined && {
      description: describeHeight(TABLE_DENSITY_SCALE[value].rowHeight),
    }),
    label: translations[value],
    value,
  }));
