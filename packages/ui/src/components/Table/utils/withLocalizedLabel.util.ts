import type { Translations } from '#ui/contexts/TranslationsContext';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import type { TableColumnMeasure } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { resolveMeasureLabel } from './resolveMeasureLabel.util';
import { toAxisHeaderLabel } from './toAxisHeaderLabel.util';

type LabelledColumn = {
  readonly axisDate?: Date;
  readonly key: unknown;
  readonly label: string;
  readonly measure?: TableColumnMeasure;
};

type WithLocalizedLabelArgs<TColumn> = {
  readonly column: TColumn;
  readonly locale: string;
  readonly translations: Pick<Translations, 'aggregates' | 'table'>;
};

export const withLocalizedLabel = <TColumn extends LabelledColumn | undefined>({
  column,
  locale,
  translations,
}: WithLocalizedLabelArgs<TColumn>): TColumn => {
  const axisLabel =
    column?.axisDate && toAxisHeaderLabel({ locale, value: column.axisDate });

  if (column?.measure !== undefined) {
    const label = resolveMeasureLabel({
      aggregates: translations.aggregates,
      measure: {
        ...column.measure,
        axisHeader: axisLabel ?? column.measure.axisHeader,
      },
    });

    return { ...column, label };
  }

  if (axisLabel !== undefined) return { ...column, label: axisLabel };

  return column?.key === ACTIONS_COLUMN_KEY &&
    column.label === DEFAULT_TRANSLATIONS.table.actions
    ? { ...column, label: translations.table.actions }
    : column;
};
