import { randomBytes } from 'node:crypto';

import type { SessionTable, SessionUserId } from './sessions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { toSessionTarget } from './to-session-target.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

const TOKEN_BYTES = 32;

type CreateSessionArgs = SessionTable & {
  readonly lifetimeSeconds: number;
  readonly userId: SessionUserId;
};

export const createSession = async ({
  lifetimeSeconds,
  schema,
  table,
  tx,
  userId,
}: CreateSessionArgs) => {
  assertWholeNumber({ name: 'lifetimeSeconds', value: lifetimeSeconds });

  const target = toSessionTarget({ schema, table });
  const token = randomBytes(TOKEN_BYTES).toString('base64url');
  const result = await runQuery<{ readonly expires_at: Date }>({
    text: `INSERT INTO ${target} ("token_hash", "user_id", "expires_at") VALUES ($1, $2, statement_timestamp() + make_interval(secs => $3)) RETURNING "expires_at"`,
    tx,
    values: [toTokenHash(token), userId, lifetimeSeconds],
  });
  const [row] = result.rows;

  if (row === undefined) {
    throw new PersistenceError({
      cause: undefined,
      fields: {},
      message: 'The database did not store the session.',
    });
  }

  return { expiresAt: row.expires_at, token };
};
