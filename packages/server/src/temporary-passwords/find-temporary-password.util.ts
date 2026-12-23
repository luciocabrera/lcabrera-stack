import type { ExecutorOptions } from '../db/db.types.ts';
import type {
  TemporaryPasswordId,
  TemporaryPasswordPurpose,
  TemporaryPasswordUserId,
} from './temporary-passwords.types.ts';

import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { runQuery } from '../db/run-query.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import {
  LOGIN_TEMPORARY_PASSWORDS_FUNCTION,
  TEMPORARY_PASSWORD_LOOKUP_LIMIT,
} from './temporary-passwords.constants.ts';

type CheckInTurnArgs = {
  readonly password: string;
  readonly secretHashes: readonly (string | undefined)[];
};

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

const checkInTurn = async ({ password, secretHashes }: CheckInTurnArgs) => {
  const matches: boolean[] = [];

  for (const secretHash of secretHashes) {
    matches.push(await isLoginSecretValid({ secret: password, secretHash }));
  }

  return matches;
};

export const findTemporaryPassword = async ({
  password,
  schema,
  tx,
  userId,
}: FindTemporaryPasswordArgs) => {
  const { rows } = await runQuery<LiveRow>({
    text: `SELECT "id", "tenant_id", "secret_hash", "purpose", "expires_at", "failed_attempts" FROM ${toSafeName(schema)}.${LOGIN_TEMPORARY_PASSWORDS_FUNCTION}($1) ORDER BY "expires_at" DESC, "id" DESC LIMIT $2`,
    tx,
    values: [userId, TEMPORARY_PASSWORD_LOOKUP_LIMIT],
  });
  const checked = rows.slice(0, TEMPORARY_PASSWORD_LOOKUP_LIMIT);
  const matches = await checkInTurn({
    password,
    secretHashes: Array.from(
      { length: TEMPORARY_PASSWORD_LOOKUP_LIMIT },
      (_slot, index) => checked[index]?.secret_hash,
    ),
  });
  const candidates = checked.map((row) => ({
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
