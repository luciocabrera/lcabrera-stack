import type {
  TableCellRenderer,
  TableColumn,
} from '@lcabrera/ui/components/Table/Table.types';

import { createEmptyColumnsState } from '@lcabrera/ui/components/Table/utils/createEmptyColumnsState.util';
import { formatCurrency } from '@lcabrera/utils/formatters/format-currency.util';
import { z } from 'zod';

import type { WorkshopCost } from './GroupedTables.types';

import { toCostGroup } from './toCostGroup.util';

const COST_COLUMNS: readonly TableColumn<WorkshopCost>[] = [
  { key: 'workshop', label: 'Workshop' },
  { key: 'state', label: 'State' },
  {
    align: 'end',
    cell: { kind: 'cents', params: {} },
    dataType: 'number',
    key: 'paidCents',
    label: 'Paid',
  },
  {
    align: 'end',
    dataType: 'currency',
    format: { currency: { currency: 'EUR' } },
    key: 'deposit',
    label: 'Deposit',
  },
];

export const COST_COLUMNS_STATE = createEmptyColumnsState<WorkshopCost>({
  columns: COST_COLUMNS,
});

export const COST_GROUPING = {
  aggregates: [
    { columnKey: 'paidCents', fn: 'sum' },
    { columnKey: 'paidCents', fn: 'count' },
    { columnKey: 'deposit', fn: 'sum' },
  ],
  keys: ['workshop'],
} as const;

export const TOTALS_GROUPING = {
  aggregates: [
    { columnKey: 'paidCents', fn: 'sum' },
    { columnKey: 'deposit', fn: 'sum' },
  ],
  keys: ['workshop'],
} as const;

export const STATE_GROUPING = {
  aggregates: TOTALS_GROUPING.aggregates,
  keys: ['workshop', 'state'],
  mode: 'rollup',
} as const;

const centsParams = z.object({});

const CENTS: TableCellRenderer<z.infer<typeof centsParams>> = {
  kind: 'cents',
  params: centsParams,
  render: ({ locale, value }) =>
    typeof value === 'number'
      ? formatCurrency({ currency: 'EUR', locale, value: value / 100 })
      : undefined,
};

export const COST_RENDERERS = [CENTS];

export const COSTS = Promise.resolve([
  toCostGroup({
    count: 3,
    deposit: '500',
    paidCents: '440800',
    workshop: 'Harbour',
  }),
  toCostGroup({
    count: 1,
    deposit: '12.5',
    paidCents: '1250',
    workshop: 'Station',
  }),
  toCostGroup({ count: 4, deposit: '512.5', paidCents: '442050' }),
]);

export const STATE_COSTS = Promise.resolve([
  toCostGroup({
    count: 2,
    deposit: '500',
    paidCents: '400800',
    state: 'Repaired',
    workshop: 'Harbour',
  }),
  toCostGroup({
    count: 1,
    deposit: '0',
    paidCents: '40000',
    state: 'Waiting for parts',
    workshop: 'Harbour',
  }),
  toCostGroup({
    count: 3,
    deposit: '500',
    isSubtotal: true,
    paidCents: '440800',
    workshop: 'Harbour',
  }),
  toCostGroup({
    count: 1,
    deposit: '12.5',
    paidCents: '1250',
    state: 'Repaired',
    workshop: 'Station',
  }),
  toCostGroup({
    count: 1,
    deposit: '12.5',
    isSubtotal: true,
    paidCents: '1250',
    workshop: 'Station',
  }),
  toCostGroup({ count: 4, deposit: '512.5', paidCents: '442050' }),
]);
