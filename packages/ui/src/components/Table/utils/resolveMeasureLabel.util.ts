import type { Translations } from '#ui/contexts/TranslationsContext';

import type { TableColumnMeasure } from '../Table.types';

type ResolveMeasureLabelArgs = {
  readonly aggregates: Translations['aggregates'];
  readonly measure: TableColumnMeasure;
};

export const resolveMeasureLabel = ({
  aggregates,
  measure: { axisHeader, fn },
}: ResolveMeasureLabelArgs) =>
  axisHeader === undefined
    ? aggregates[fn]
    : `${aggregates[fn]} · ${axisHeader}`;
