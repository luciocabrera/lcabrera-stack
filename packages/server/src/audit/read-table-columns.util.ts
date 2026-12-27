import type { TransactionClient } from '../db/db.types.ts';

import { assertSafeIdentifier } from '../db/query-builder/assert-safe-identifier.util.ts';
import { runQuery } from '../db/run-query.util.ts';

export type TableColumns = {
  readonly all: ReadonlySet<string>;
  readonly generated: ReadonlySet<string>;
};

type ColumnRow = {
  readonly column_name: string;
  readonly is_generated: boolean;
  readonly table_name: string;
};

type ReadTableColumnsArgs = {
  readonly schema: string;
  readonly tables: readonly string[];
  readonly tx: TransactionClient;
};

export const readTableColumns = async ({
  schema,
  tables,
  tx,
}: ReadTableColumnsArgs) => {
  assertSafeIdentifier(schema);

  const { rows } = await runQuery<ColumnRow>({
    text: `SELECT relation.relname AS table_name, attribute.attname AS column_name,
  attribute.attgenerated <> '' AS is_generated
FROM pg_catalog.pg_attribute AS attribute
JOIN pg_catalog.pg_class AS relation ON relation.oid = attribute.attrelid
JOIN pg_catalog.pg_namespace AS namespace ON namespace.oid = relation.relnamespace
WHERE namespace.nspname = $1 AND relation.relname = ANY ($2::text[])
  AND attribute.attnum > 0 AND NOT attribute.attisdropped`,
    tx,
    values: [schema, tables],
  });

  return ({ table }: { readonly table: string }): TableColumns => {
    const own = rows.filter(({ table_name }) => table_name === table);

    return {
      all: new Set(own.map(({ column_name }) => column_name)),
      generated: new Set(
        own
          .filter(({ is_generated }) => is_generated)
          .map(({ column_name }) => column_name),
      ),
    };
  };
};
