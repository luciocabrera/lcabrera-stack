import type { WorkshopCost } from './GroupedTables.types';

type ToCostGroupArgs = {
  readonly count: number;
  readonly deposit: string;
  readonly isSubtotal?: boolean;
  readonly paidCents: string;
  readonly state?: string;
  readonly workshop?: string;
};

export const toCostGroup = ({
  count,
  deposit,
  isSubtotal,
  paidCents,
  state,
  workshop,
}: ToCostGroupArgs): WorkshopCost => ({
  tableGroup: {
    aggregates: [
      { columnKey: 'paidCents', fn: 'sum', value: paidCents },
      { columnKey: 'paidCents', fn: 'count', value: count },
      { columnKey: 'deposit', fn: 'sum', value: deposit },
    ],
    count,
    isSubtotal: isSubtotal ?? workshop === undefined,
    path: Object.entries({ state, workshop }).flatMap(([columnKey, label]) =>
      label === undefined ? [] : [{ columnKey, label, value: label }],
    ),
  },
});
