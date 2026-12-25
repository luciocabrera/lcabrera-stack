import type {
  TableColumn,
  TableColumnGroupingCapability,
} from '#ui/components/Table/Table.types';

import { resolveGroupKeyAvailability } from './resolveGroupKeyAvailability.util';

type ResolveInitialGroupKeyPeriodArgs<TData> = {
  readonly capability: TableColumnGroupingCapability | undefined;
  readonly column: TableColumn<TData> | undefined;
};

export const resolveInitialGroupKeyPeriod = <TData>({
  capability,
  column,
}: ResolveInitialGroupKeyPeriodArgs<TData>) => {
  const offered = capability?.periods ?? [];
  const { defaultPeriod, isRawPeriodHidden = false } = column?.grouping ?? {};

  return (
    offered.find((period) => period === defaultPeriod) ??
    (isRawPeriodHidden
      ? offered[0]
      : resolveGroupKeyAvailability<TData>({ capability, column })
          .requiredPeriod)
  );
};
