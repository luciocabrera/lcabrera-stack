import type { Labels } from '#ui/contexts/LabelsContext';

import type { TableColumnMeasure } from '../Table.types';

type ResolveMeasureLabelArgs = {
  readonly aggregates: Labels['aggregates'];
  readonly measure: TableColumnMeasure;
};

export const resolveMeasureLabel = ({
  aggregates,
  measure: { axisHeader, fn },
}: ResolveMeasureLabelArgs) =>
  axisHeader === undefined
    ? aggregates[fn]
    : `${aggregates[fn]} · ${axisHeader}`;
