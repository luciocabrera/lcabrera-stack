import { readTenantKey } from './env.schema.ts';
import { assertSafeIdentifier } from './query-builder/assert-safe-identifier.util.ts';
import { quoteIdentifier } from './query-builder/quote-identifier.util.ts';
import { runQuery } from './run-query.util.ts';

type ResolveTenantArgs = {
  readonly env: NodeJS.ProcessEnv;
  readonly schema: string;
  readonly table: string;
};

export const resolveTenant = async ({
  env,
  schema,
  table,
}: ResolveTenantArgs) => {
  const key = readTenantKey({ env });

  assertSafeIdentifier(schema);
  assertSafeIdentifier(table);

  const { rows } = await runQuery<{ readonly id: string }>({
    text: `SELECT "id"::text AS "id" FROM ${quoteIdentifier(schema)}.${quoteIdentifier(table)} WHERE "key" = $1`,
    values: [key],
  });
  const [row, other] = rows;

  if (other !== undefined) {
    throw new Error(
      `TENANT_KEY is "${key}", and more than one row of ${schema}.${table} has that key.`,
    );
  }

  if (row === undefined) {
    throw new Error(
      `TENANT_KEY is "${key}", and no row of ${schema}.${table} has that key.`,
    );
  }

  return row.id;
};
