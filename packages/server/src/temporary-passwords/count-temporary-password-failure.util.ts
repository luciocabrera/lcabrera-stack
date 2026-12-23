import type {
  TemporaryPasswordId,
  TemporaryPasswordTable,
} from './temporary-passwords.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { LIVE_TEMPORARY_PASSWORD_SQL } from './temporary-passwords.constants.ts';

type CountTemporaryPasswordFailureArgs = TemporaryPasswordTable & {
  readonly id: TemporaryPasswordId;
};

export const countTemporaryPasswordFailure = async ({
  id,
  schema,
  table,
  tx,
}: CountTemporaryPasswordFailureArgs) => {
  const result = await runQuery<{ readonly failed_attempts: number }>({
    text: `UPDATE ${toSessionTarget({ schema, table })} SET "failed_attempts" = "failed_attempts" + 1 WHERE "id" = $1 AND ${LIVE_TEMPORARY_PASSWORD_SQL} RETURNING "failed_attempts"`,
    tx,
    values: [id],
  });

  return result.rows[0]?.failed_attempts;
};
