import type {
  ColumnGroupingCapability,
  GroupKeyPeriod,
} from '../group-query-builder/group-query-builder.types.ts';
import type { GroupKeyTruncation } from './olap.types.ts';

type ToGroupKeyTruncationsArgs = {
  readonly capabilities: Readonly<Record<string, ColumnGroupingCapability>>;
  readonly periods: Readonly<Record<string, GroupKeyPeriod>> | undefined;
  readonly timeZones?: Readonly<Partial<Record<string, string>>>;
};

export const toGroupKeyTruncations = ({
  capabilities,
  periods = {},
  timeZones = {},
}: ToGroupKeyTruncationsArgs): Readonly<Record<string, GroupKeyTruncation>> => {
  const truncations: Record<string, GroupKeyTruncation> = {};

  const requested = Object.entries(periods);

  for (const [column, period] of requested) {
    const capability = capabilities[column];

    if (capability === undefined) continue;

    const isZoned = capability.typeName === 'timestamptz';
    const timeZone =
      isZoned && Object.hasOwn(timeZones, column)
        ? timeZones[column]
        : undefined;

    truncations[column] = {
      isZoned,
      period,
      ...(timeZone !== undefined && { timeZone }),
    };
  }

  return truncations;
};
