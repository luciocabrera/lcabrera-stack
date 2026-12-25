import type { TransactionClient } from '../db/db.types.ts';
import type { RateLimitCheck } from '../rate-limit/rate-limit.types.ts';
import type { LoginUser } from './sessions.types.ts';

import { withTransaction } from '../db/with-transaction.util.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { combineRateLimits } from '../rate-limit/combine-rate-limits.util.ts';
import { checkLoginSecret } from './check-login-secret.util.ts';
import { createSession } from './create-session.util.ts';
import { deleteExpiredSessions } from './delete-expired-sessions.util.ts';
import { toOptionalColumns } from './to-optional-columns.util.ts';
import { toSessionTarget } from './to-session-target.util.ts';

type LockLoginUserArgs<TUser extends LoginUser> = {
  readonly tx: TransactionClient;
  readonly user: TUser;
};

type StartLoginSessionArgs<TUser extends LoginUser> = {
  /** The user the login names, or `undefined` when there is none. Called only once every limit allows the attempt. */
  readonly findUser: () => Promise<TUser | undefined>;
  readonly lifetimeSeconds: number;
  /** Asked in order. The first that refuses ends the login, and the later ones are not asked. */
  readonly limits: readonly RateLimitCheck[];
  /** Locks the user's row in `tx` and answers `true` only if its hash is still `user.secretHash`. */
  readonly lockUser: (args: LockLoginUserArgs<TUser>) => Promise<boolean>;
  readonly schema: string;
  readonly scope?: string;
  readonly secret: string;
  readonly table: string;
  readonly tenantId?: string;
};

export const startLoginSession = async <TUser extends LoginUser>({
  findUser,
  lifetimeSeconds,
  limits,
  lockUser,
  schema,
  scope,
  secret,
  table,
  tenantId,
}: StartLoginSessionArgs<TUser>) => {
  assertWholeNumber({ name: 'lifetimeSeconds', value: lifetimeSeconds });
  toOptionalColumns({ scope, tenantId });
  toSessionTarget({ schema, table });

  const limit = await combineRateLimits({ checks: limits });
  if (!limit.isAllowed) {
    return {
      retryAfterSeconds: limit.retryAfterSeconds,
      status: 'limited',
    } as const;
  }

  const found = await findUser();
  const check = await checkLoginSecret({ secret, user: found });
  if (check.status === 'busy') {
    await limit.giveBack();
    return { status: 'busy', user: found } as const;
  }
  if (check.status === 'refused') {
    return { status: 'refused', user: found } as const;
  }

  const { user } = check;
  await deleteExpiredSessions({ schema, table });
  const session = await withTransaction({
    run: async (tx) =>
      (await lockUser({ tx, user }))
        ? createSession({
            lifetimeSeconds,
            schema,
            scope,
            table,
            tenantId,
            tx,
            userId: user.id,
          })
        : undefined,
  });
  if (session === undefined) {
    return { status: 'refused', user } as const;
  }

  await limit.giveBack();
  return { ...session, status: 'started', user } as const;
};
