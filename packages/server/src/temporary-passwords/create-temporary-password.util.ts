import type {
  TemporaryPasswordId,
  TemporaryPasswordPurpose,
  TemporaryPasswordShape,
  TemporaryPasswordTable,
  TemporaryPasswordUserId,
} from './temporary-passwords.types.ts';

import { hashSecret } from '../crypto/hash-secret.util.ts';
import { runQuery } from '../db/run-query.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { generateTemporaryPassword } from './generate-temporary-password.util.ts';
import { TEMPORARY_PASSWORD_LIFETIME_SECONDS } from './temporary-passwords.constants.ts';

type CreatedRow = {
  readonly expires_at: Date;
  readonly id: TemporaryPasswordId;
};

type CreateTemporaryPasswordArgs = TemporaryPasswordShape &
  TemporaryPasswordTable & {
    readonly lifetimeSeconds?: number;
    readonly purpose: TemporaryPasswordPurpose;
    readonly userId: TemporaryPasswordUserId;
  };

export const createTemporaryPassword = async ({
  digits,
  lifetimeSeconds = TEMPORARY_PASSWORD_LIFETIME_SECONDS,
  purpose,
  schema,
  table,
  tx,
  userId,
  words,
}: CreateTemporaryPasswordArgs) => {
  assertWholeNumber({ name: 'lifetimeSeconds', value: lifetimeSeconds });

  const target = toSessionTarget({ schema, table });
  const password = generateTemporaryPassword({ digits, words });
  const result = await runQuery<CreatedRow>({
    text: `INSERT INTO ${target} ("user_id", "purpose", "secret_hash", "expires_at") VALUES ($1, $2, $3, statement_timestamp() + make_interval(secs => $4)) RETURNING "id", "expires_at"`,
    tx,
    values: [
      userId,
      purpose,
      hashSecret({ secret: password }),
      lifetimeSeconds,
    ],
  });
  const [row] = result.rows;

  if (row === undefined) {
    throw new PersistenceError({
      cause: undefined,
      fields: {},
      message: 'The database did not store the temporary password.',
    });
  }

  return { expiresAt: row.expires_at, id: row.id, password };
};
