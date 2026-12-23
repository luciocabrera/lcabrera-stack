import type {
  SessionTable,
  SessionToken,
  SessionUserId,
} from './sessions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { isSessionToken } from './is-session-token.util.ts';
import { toSessionTarget } from './to-session-target.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

type FindSessionArgs = SessionTable & {
  readonly token: SessionToken;
};

type SessionRow = {
  readonly expires_at: Date;
  readonly scope: null | string;
  readonly tenant_id: null | string;
  readonly user_id: SessionUserId;
};

export const findSession = async ({
  schema,
  table,
  token,
  tx,
}: FindSessionArgs) => {
  if (!isSessionToken(token)) {
    return;
  }

  const result = await runQuery<SessionRow>({
    text: `SELECT "user_id", "expires_at", to_jsonb("session".*) ->> 'scope' AS "scope", to_jsonb("session".*) ->> 'tenant_id' AS "tenant_id" FROM ${toSessionTarget({ schema, table })} AS "session" WHERE "token_hash" = $1 AND "expires_at" > statement_timestamp()`,
    tx,
    values: [toTokenHash(token)],
  });
  const [row] = result.rows;

  return (
    row && {
      expiresAt: row.expires_at,
      scope: row.scope,
      tenantId: row.tenant_id,
      userId: row.user_id,
    }
  );
};
