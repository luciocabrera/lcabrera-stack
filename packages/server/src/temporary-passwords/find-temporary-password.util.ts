import type { ExecutorOptions } from '../db/db.types.ts';
import type {
  TemporaryPasswordId,
  TemporaryPasswordPurpose,
  TemporaryPasswordUserId,
} from './temporary-passwords.types.ts';

import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { runQuery } from '../db/run-query.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { LOGIN_TEMPORARY_PASSWORDS_FUNCTION } from './temporary-passwords.constants.ts';

type FindTemporaryPasswordArgs = ExecutorOptions & {
  readonly password: string;
  readonly schema: string;
  readonly userId: TemporaryPasswordUserId;
};

type LiveRow = {
  readonly expires_at: Date;
  readonly failed_attempts: number;
  readonly id: TemporaryPasswordId;
  readonly purpose: TemporaryPasswordPurpose;
  readonly secret_hash: string;
  readonly tenant_id: string;
};

export const findTemporaryPassword = async ({
  password,
  schema,
  tx,
  userId,
}: FindTemporaryPasswordArgs) => {
  const { rows } = await runQuery<LiveRow>({
    text: `SELECT "id", "tenant_id", "secret_hash", "purpose", "expires_at", "failed_attempts" FROM ${toSafeName(schema)}.${LOGIN_TEMPORARY_PASSWORDS_FUNCTION}($1)`,
    tx,
    values: [userId],
  });
  const hashes =
    rows.length === 0 ? [undefined] : rows.map((row) => row.secret_hash);
  const matches = await Promise.all(
    hashes.map((secretHash) =>
      isLoginSecretValid({ secret: password, secretHash }),
    ),
  );
  const candidates = rows.map((row) => ({
    expiresAt: row.expires_at,
    failedAttempts: row.failed_attempts,
    id: row.id,
    purpose: row.purpose,
    tenantId: row.tenant_id,
  }));

  return {
    candidates,
    match: candidates.find((_candidate, index) => matches[index]),
  };
};
