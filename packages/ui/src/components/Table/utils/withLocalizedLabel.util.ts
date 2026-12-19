import type { Labels } from '#ui/contexts/LabelsContext';

import { DEFAULT_LABELS } from '#ui/contexts/LabelsContext';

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
  readonly labels: Pick<Labels, 'aggregates' | 'table'>;
};

/** Columns carry the English text in state; the reader's language is applied when a column is read. */
export const withLocalizedLabel = <TColumn extends LabelledColumn | undefined>({
  column,
  labels,
}: WithLocalizedLabelArgs<TColumn>): TColumn => {
  if (column?.measure !== undefined) {
    const label = resolveMeasureLabel({
      aggregates: labels.aggregates,
      measure: column.measure,
    });

    return { ...column, label };
  }

  return column?.key === ACTIONS_COLUMN_KEY &&
    column.label === DEFAULT_LABELS.table.actions
    ? { ...column, label: labels.table.actions }
    : column;
};
