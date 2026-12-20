import type { SessionTable } from './sessions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from './to-session-target.util.ts';

export const deleteExpiredSessions = async ({
  schema,
  table,
  tx,
}: SessionTable) => {
  await runQuery({
    text: `DELETE FROM ${toSessionTarget({ schema, table })} WHERE "expires_at" <= statement_timestamp()`,
    tx,
    values: [],
  });
};
