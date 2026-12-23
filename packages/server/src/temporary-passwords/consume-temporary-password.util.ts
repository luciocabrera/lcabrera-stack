import type {
  TemporaryPasswordId,
  TemporaryPasswordTable,
} from './temporary-passwords.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { LIVE_TEMPORARY_PASSWORD_SQL } from './temporary-passwords.constants.ts';

type ConsumeTemporaryPasswordArgs = TemporaryPasswordTable & {
  readonly id: TemporaryPasswordId;
};

export const consumeTemporaryPassword = async ({
  id,
  schema,
  table,
  tx,
}: ConsumeTemporaryPasswordArgs) => {
  const result = await runQuery<{ readonly id: TemporaryPasswordId }>({
    text: `UPDATE ${toSessionTarget({ schema, table })} SET "used_at" = statement_timestamp() WHERE "id" = $1 AND ${LIVE_TEMPORARY_PASSWORD_SQL} RETURNING "id"`,
    tx,
    values: [id],
  });

  return result.rows.length === 1;
};
