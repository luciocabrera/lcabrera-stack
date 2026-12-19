import type { Translations } from '#ui/contexts/TranslationsContext';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import type { TableColumnMeasure } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { resolveMeasureLabel } from './resolveMeasureLabel.util';

type LabelledColumn = {
  readonly key: unknown;
  readonly label: string;
  readonly measure?: TableColumnMeasure;
};

type WithLocalizedLabelArgs<TColumn> = {
  readonly column: TColumn;
  readonly translations: Pick<Translations, 'aggregates' | 'table'>;
};

/** Columns carry the English text in state; the reader's language is applied when a column is read. */
export const withLocalizedLabel = <TColumn extends LabelledColumn | undefined>({
  column,
  translations,
}: WithLocalizedLabelArgs<TColumn>): TColumn => {
  if (column?.measure !== undefined) {
    const label = resolveMeasureLabel({
      aggregates: translations.aggregates,
      measure: column.measure,
    });

    return { ...column, label };
  }

  return column?.key === ACTIONS_COLUMN_KEY &&
    column.label === DEFAULT_TRANSLATIONS.table.actions
    ? { ...column, label: translations.table.actions }
    : column;
};
