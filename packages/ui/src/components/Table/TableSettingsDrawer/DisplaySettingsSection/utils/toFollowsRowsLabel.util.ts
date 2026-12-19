import type { TableDensity } from '#ui/components/Table/Table.types';
import type { Labels } from '#ui/contexts/LabelsContext';

type ToFollowsRowsLabelArgs = {
  readonly defaultDensity: TableDensity | undefined;
  readonly labels: Pick<Labels, 'densities' | 'tableSettings'>;
};

export const toFollowsRowsLabel = ({
  defaultDensity,
  labels: { densities, tableSettings },
}: ToFollowsRowsLabelArgs) =>
  defaultDensity === undefined
    ? tableSettings.densitySameAsRows
    : tableSettings.densityDefault(densities[defaultDensity]);
