import type { LoginEventTable } from './login-events.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { LOGIN_EVENT_RETENTION_DAYS } from './login-events.constants.ts';

type DeleteOldLoginEventsArgs = LoginEventTable & {
  readonly days?: number;
};

export const deleteOldLoginEvents = async ({
  days = LOGIN_EVENT_RETENTION_DAYS,
  schema,
  table,
  tx,
}: DeleteOldLoginEventsArgs) => {
  assertWholeNumber({ name: 'days', value: days });

  const result = await runQuery({
    text: `DELETE FROM ${toSessionTarget({ schema, table })} WHERE "at" < statement_timestamp() - make_interval(days => $1)`,
    tx,
    values: [days],
  });

  return result.rowCount ?? 0;
};
