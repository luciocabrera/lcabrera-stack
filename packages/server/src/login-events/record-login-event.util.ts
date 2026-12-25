import type {
  LoginEventTable,
  LoginEventUserId,
  LoginOutcome,
} from './login-events.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toTenantId } from '../db/to-tenant-id.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { LOGIN_OUTCOMES } from './login-events.constants.ts';

const KNOWN_OUTCOMES = new Set<string>(LOGIN_OUTCOMES);

type RecordLoginEventArgs = LoginEventTable & {
  readonly address?: string;
  readonly email?: string;
  readonly outcome: LoginOutcome;
  readonly tenantId?: string;
  readonly userAgent?: null | string;
  readonly userId?: LoginEventUserId;
};

export const recordLoginEvent = async ({
  address,
  email,
  outcome,
  schema,
  table,
  tenantId,
  tx,
  userAgent,
  userId,
}: RecordLoginEventArgs) => {
  if (!KNOWN_OUTCOMES.has(outcome)) {
    throw new RangeError(
      `outcome must be one of ${LOGIN_OUTCOMES.join(', ')}.`,
    );
  }
  if (outcome === 'unknown_email' && userId !== undefined) {
    throw new RangeError('An unknown_email event takes no userId.');
  }

  const target = toSessionTarget({ schema, table });
  const tenant = tenantId === undefined ? [] : [toTenantId({ tenantId })];
  const tenantColumn = tenant.length === 0 ? '' : ', "tenant_id"';
  const tenantPlaceholder = tenant.length === 0 ? '' : ', $6';

  await runQuery({
    text: `INSERT INTO ${target} ("at", "outcome", "user_id", "email", "address", "user_agent"${tenantColumn}) VALUES (statement_timestamp(), $1, $2, $3, $4, $5${tenantPlaceholder})`,
    tx,
    values: [
      outcome,
      userId,
      outcome === 'unknown_email' ? undefined : email,
      address,
      userAgent,
      ...tenant,
    ],
  });
};
