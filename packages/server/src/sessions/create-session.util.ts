import { randomBytes } from 'node:crypto';

import type { SessionTable, SessionUserId } from './sessions.types.ts';

import { quoteIdentifier } from '../db/query-builder/quote-identifier.util.ts';
import { runQuery } from '../db/run-query.util.ts';
import { toTenantId } from '../db/to-tenant-id.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';
import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { toSessionTarget } from './to-session-target.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

const TOKEN_BYTES = 32;
const FIXED_VALUE_COUNT = 3;

type CreateSessionArgs = SessionTable & {
  readonly lifetimeSeconds: number;
  readonly scope?: string;
  readonly tenantId?: string;
  readonly userId: SessionUserId;
};

const toOptionalColumns = ({
  scope,
  tenantId,
}: Pick<CreateSessionArgs, 'scope' | 'tenantId'>) => {
  if (scope === '') {
    throw new RangeError('scope must not be empty.');
  }

  return [
    { name: 'scope', value: scope },
    {
      name: 'tenant_id',
      value: tenantId === undefined ? undefined : toTenantId({ tenantId }),
    },
  ].filter((column) => column.value !== undefined);
};

export const createSession = async ({
  lifetimeSeconds,
  schema,
  scope,
  table,
  tenantId,
  tx,
  userId,
}: CreateSessionArgs) => {
  assertWholeNumber({ name: 'lifetimeSeconds', value: lifetimeSeconds });

  const optional = toOptionalColumns({ scope, tenantId });
  const target = toSessionTarget({ schema, table });
  const token = randomBytes(TOKEN_BYTES).toString('base64url');
  const columns = optional
    .map((column) => `, ${quoteIdentifier(column.name)}`)
    .join('');
  const placeholders = optional
    .map((_column, index) => `, $${String(FIXED_VALUE_COUNT + index + 1)}`)
    .join('');
  const result = await runQuery<{ readonly expires_at: Date }>({
    text: `INSERT INTO ${target} ("token_hash", "user_id", "expires_at"${columns}) VALUES ($1, $2, statement_timestamp() + make_interval(secs => $3)${placeholders}) RETURNING "expires_at"`,
    tx,
    values: [
      toTokenHash(token),
      userId,
      lifetimeSeconds,
      ...optional.map((column) => column.value),
    ],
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
