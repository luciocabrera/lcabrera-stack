import type { TableDensity } from '#ui/components/Table/Table.types';

import type { DEFAULT_DENSITY_CHOICE } from './DensitySection.constants';

export type DensityChoice = TableDensity | typeof DEFAULT_DENSITY_CHOICE;

export type DensitySectionProps = {
  readonly defaultLabel: string;
  /** Describes each level by its row height; unset lists the levels by name only. */
  readonly describeHeight?: (pixels: number) => string;
  readonly isBusy?: boolean;
  readonly name: string;
  readonly onChange: (density: TableDensity | undefined) => void;
  readonly title: string;
  readonly value: TableDensity | undefined;
};
