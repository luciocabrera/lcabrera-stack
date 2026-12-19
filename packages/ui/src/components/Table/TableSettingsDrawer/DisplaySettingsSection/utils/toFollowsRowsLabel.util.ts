import type { TableDensity } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

type ToFollowsRowsLabelArgs = {
  readonly defaultDensity: TableDensity | undefined;
  readonly translations: Pick<Translations, 'densities' | 'tableSettings'>;
};

export const toFollowsRowsLabel = ({
  defaultDensity,
  translations: { densities, tableSettings },
}: ToFollowsRowsLabelArgs) =>
  defaultDensity === undefined
    ? tableSettings.densitySameAsRows
    : tableSettings.densityDefault(densities[defaultDensity]);
