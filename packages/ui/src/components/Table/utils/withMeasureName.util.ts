import type { Translations } from '#ui/contexts/TranslationsContext';

import type { TableColumn } from '../Table.types';

import { withLocalizedLabel } from './withLocalizedLabel.util';

type WithMeasureNameArgs<TData> = {
  readonly column: TableColumn<TData>;
  /** The label of the measured column alone. */
  readonly hasColumnHeading?: boolean;
  readonly locale: string;
  readonly translations: Pick<
    Translations,
    'aggregates' | 'grouping' | 'table'
  >;
};

/** Labels a measure with the column it measures, for a place that does not show the band above the header. */
export const withMeasureName = <TData>({
  column,
  hasColumnHeading = false,
  locale,
  translations,
}: WithMeasureNameArgs<TData>) => {
  const { headerGroupLabel, measure } = column;
  const { aggregates, grouping } = translations;

  if (measure === undefined || headerGroupLabel === undefined) {
    return withLocalizedLabel({ column, locale, translations });
  }

  if (hasColumnHeading) return { ...column, label: headerGroupLabel };

  const name = grouping.aggregateOf({
    aggregate: aggregates[measure.fn],
    column: headerGroupLabel,
  });

  return withLocalizedLabel({
    column,
    locale,
    translations: {
      ...translations,
      aggregates: { ...aggregates, [measure.fn]: name },
    },
  });
};
