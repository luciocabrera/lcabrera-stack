import type { TableCardField, TableColumn } from '../Table.types';
import type { TableCardColumn } from './toCardColumns.util';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { findCardLeadColumn } from './findCardLeadColumn.util';
import { toCardColumns } from './toCardColumns.util';

type ReadLeadTextArgs<TData extends Record<string, unknown>> = {
  readonly columns: readonly TableCardColumn<TData>[];
  readonly row: TData;
};

type ResolveRowLabelArgs<TData extends Record<string, unknown>> = {
  readonly cardFields?: readonly TableCardField<TData>[];
  readonly columns: readonly TableColumn<TData>[];
  readonly row: TData;
};

const readLeadText = <TData extends Record<string, unknown>>({
  columns,
  row,
}: ReadLeadTextArgs<TData>) => {
  const lead = findCardLeadColumn({ columns });
  const value = lead && row[lead.valueKey ?? lead.key];

  return typeof value === 'string' || typeof value === 'number'
    ? String(value).trim()
    : '';
};

export const resolveRowLabel = <TData extends Record<string, unknown>>({
  cardFields = [],
  columns,
  row,
}: ResolveRowLabelArgs<TData>) => {
  const declared = columns.find(({ key }) => key === ACTIONS_COLUMN_KEY);

  if (declared?.rowLabel !== undefined) return declared.rowLabel(row);

  return (
    readLeadText({ columns: toCardColumns({ cardFields, columns }), row }) ||
    readLeadText({ columns, row })
  );
};
