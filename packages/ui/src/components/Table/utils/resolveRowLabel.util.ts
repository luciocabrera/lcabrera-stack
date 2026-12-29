import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { findCardLeadColumn } from './findCardLeadColumn.util';

type ResolveRowLabelArgs<TData extends Record<string, unknown>> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly row: TData;
};

export const resolveRowLabel = <TData extends Record<string, unknown>>({
  columns,
  row,
}: ResolveRowLabelArgs<TData>) => {
  const declared = columns.find(({ key }) => key === ACTIONS_COLUMN_KEY);

  if (declared?.rowLabel !== undefined) return declared.rowLabel(row);

  const lead = findCardLeadColumn({ columns });
  const value = lead && row[lead.key];

  return typeof value === 'string' || typeof value === 'number'
    ? String(value).trim()
    : '';
};
