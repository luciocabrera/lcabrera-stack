import type { WorkshopCost } from './GroupedTables.types';

type ToCostGroupArgs = {
  readonly count: number;
  readonly deposit: string;
  readonly paidCents: string;
  readonly workshop?: string;
};

export const toCostGroup = ({
  count,
  deposit,
  paidCents,
  workshop,
}: ToCostGroupArgs): WorkshopCost => ({
  tableGroup: {
    aggregates: [
      { columnKey: 'paidCents', fn: 'sum', value: paidCents },
      { columnKey: 'paidCents', fn: 'count', value: count },
      { columnKey: 'deposit', fn: 'sum', value: deposit },
    ],
    count,
    isSubtotal: workshop === undefined,
    path:
      workshop === undefined
        ? []
        : [{ columnKey: 'workshop', label: workshop, value: workshop }],
  },
});
