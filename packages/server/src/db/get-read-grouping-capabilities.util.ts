import type { ExecutorOptions } from './db.types.ts';
import type {
  ColumnReference,
  ReadScope,
} from './query-builder/query-builder.types.ts';

import { getColumnGroupingCapabilities } from './get-column-grouping-capabilities.util.ts';

type GetReadGroupingCapabilitiesArgs = ExecutorOptions & {
  readonly references: readonly ColumnReference[];
  readonly schema: string;
  readonly scope?: ReadScope;
  readonly table: string;
};

const readInOrder = async <TResult>(
  reads: readonly (() => Promise<TResult>)[],
) =>
  reads.reduce<Promise<readonly TResult[]>>(
    async (done, read) => [...(await done), await read()],
    Promise.resolve([]),
  );

export const getReadGroupingCapabilities = async ({
  references,
  schema,
  scope,
  table,
  tx,
}: GetReadGroupingCapabilitiesArgs) => {
  const joinedReferences = references.filter(
    (reference) => typeof reference !== 'string',
  );
  const sources = [...(scope?.joins ?? [])].filter(([alias]) =>
    joinedReferences.some((reference) => reference.source === alias),
  );

  const reads = [
    async () =>
      getColumnGroupingCapabilities({
        columns: references.filter(
          (reference) => typeof reference === 'string',
        ),
        schema,
        table,
        tx,
      }),
    ...sources.map(([alias, source]) => async () => {
      const capabilities = await getColumnGroupingCapabilities({
        columns: joinedReferences
          .filter((reference) => reference.source === alias)
          .map((reference) => reference.column),
        schema: source.schema,
        table: source.table,
        tx,
      });

      return Object.fromEntries(
        Object.entries(capabilities).map(([column, capability]) => [
          `${alias}.${column}`,
          capability,
        ]),
      );
    }),
  ];
  const resolved =
    tx === undefined
      ? await Promise.all(reads.map(async (read) => read()))
      : await readInOrder(reads);

  return Object.fromEntries(
    resolved.flatMap((capabilities) => Object.entries(capabilities)),
  );
};
