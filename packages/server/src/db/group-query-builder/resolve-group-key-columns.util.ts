import type {
  ColumnReference,
  ReadScope,
} from '../query-builder/query-builder.types.ts';
import type {
  ColumnGroupingCapability,
  GroupKeyPeriod,
} from './group-query-builder.types.ts';

import { buildProjectedColumn } from '../query-builder/build-projected-column.util.ts';
import { resolveColumnReference } from '../query-builder/resolve-column-reference.util.ts';
import { resolveGroupKeyExpression } from './resolve-group-key-expression.util.ts';

type GroupKeyColumn = {
  readonly expression: string;
  readonly name: string;
  readonly projection: string;
  readonly timeZone?: string;
};

type ResolvedGroupKeyColumns = {
  readonly columns: GroupKeyColumn[];
  readonly zoneCount: number;
};

type ResolveGroupKeyColumnsArgs = {
  readonly allowedColumns: readonly string[];
  readonly capabilities: Readonly<Record<string, ColumnGroupingCapability>>;
  readonly keys: readonly ColumnReference[];
  readonly periods?: Readonly<Record<string, GroupKeyPeriod>>;
  readonly scope?: ReadScope;
  readonly startParamIndex?: number;
  readonly timeZones?: Readonly<Partial<Record<string, string>>>;
};

export const resolveGroupKeyColumns = ({
  allowedColumns,
  capabilities,
  keys,
  periods,
  scope,
  startParamIndex = 1,
  timeZones = {},
}: ResolveGroupKeyColumnsArgs) =>
  keys.reduce<ResolvedGroupKeyColumns>(
    ({ columns, zoneCount }, reference) => {
      const column = resolveColumnReference({
        allowedColumns,
        reference,
        scope,
      });
      const period = periods?.[column.name];
      const typeName = capabilities[column.name]?.typeName;
      const timeZone =
        period !== undefined &&
        typeName === 'timestamptz' &&
        Object.hasOwn(timeZones, column.name)
          ? timeZones[column.name]
          : undefined;
      const expression = resolveGroupKeyExpression({
        columnSql: column.sql,
        key: column.name,
        period,
        typeName,
        ...(timeZone !== undefined && {
          timeZoneParam: `$${String(startParamIndex + zoneCount)}`,
        }),
      });
      const projection = buildProjectedColumn({
        isAliased: column.isJoined || period !== undefined,
        name: column.name,
        sql: expression,
      });

      columns.push({ expression, name: column.name, projection, timeZone });

      return {
        columns,
        zoneCount: timeZone === undefined ? zoneCount : zoneCount + 1,
      };
    },
    { columns: [], zoneCount: 0 },
  ).columns;
