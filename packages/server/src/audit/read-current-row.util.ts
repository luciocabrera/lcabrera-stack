import type { TransactionClient } from '../db/db.types.ts';
import type { AuditRowKey, AuditRowValues } from './audit.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { parseLoggedJson } from './parse-logged-json.util.ts';

type ReadCurrentRowArgs = {
  readonly hasTenant: boolean;
  readonly rowKey: AuditRowKey;
  readonly schema: string;
  readonly table: string;
  readonly tx: TransactionClient;
};

export const readCurrentRow = async ({
  hasTenant,
  rowKey,
  schema,
  table,
  tx,
}: ReadCurrentRowArgs) => {
  const target = toSessionTarget({ schema, table });
  const conditions = Object.keys(rowKey).map((column) => {
    const name = toSafeName(column);

    return `item.${name} = wanted.${name}`;
  });

  if (hasTenant) {
    conditions.push(`item.tenant_id = ${CURRENT_TENANT_SQL}`);
  }

  const { rows } = await runQuery<{ readonly values: string }>({
    text: `SELECT to_jsonb(item)::text AS values
FROM ${target} AS item, jsonb_populate_record(NULL::${target}, $1::jsonb) AS wanted
WHERE ${conditions.join(' AND ')}
FOR UPDATE OF item`,
    tx,
    values: [JSON.stringify(rowKey)],
  });

  return rows.map(({ values }) => parseLoggedJson(values) as AuditRowValues)[0];
};
