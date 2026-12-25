import type { TransactionClient } from '../db/db.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { ROLES_TABLE, USER_ROLES_TABLE } from './permissions.constants.ts';
import { toUserId } from './to-user-id.util.ts';

type IsLastOwnerArgs = {
  readonly membersTable: string;
  readonly schema: string;
  readonly tx: TransactionClient;
  readonly userId: string;
};

type ToActiveOwnersSqlArgs = {
  readonly membersTable: string;
  readonly schema: string;
};

const toActiveOwnersSql = ({ membersTable, schema }: ToActiveOwnersSqlArgs) => {
  const members = toSessionTarget({ schema, table: membersTable });
  const roles = toSessionTarget({ schema, table: ROLES_TABLE });
  const userRoles = toSessionTarget({ schema, table: USER_ROLES_TABLE });

  return `SELECT holder.user_id
FROM ${userRoles} AS holder
JOIN ${roles} AS owner_role
  ON (owner_role.tenant_id, owner_role.id) = (holder.tenant_id, holder.role_id)
JOIN ${members} AS membership
  ON (membership.tenant_id, membership.user_id) = (holder.tenant_id, holder.user_id)
WHERE owner_role.is_system
  AND membership.status = 'active'
  AND holder.tenant_id = ${CURRENT_TENANT_SQL}
ORDER BY holder.user_id
FOR UPDATE OF holder, membership`;
};

export const isLastOwner = async ({
  membersTable,
  schema,
  tx,
  userId,
}: IsLastOwnerArgs) => {
  const text = toActiveOwnersSql({ membersTable, schema });
  const id = toUserId(userId);
  const { rows } = await runQuery<{ readonly user_id: string }>({
    text,
    tx,
    values: [],
  });
  const [first, second] = rows;

  return first?.user_id === id && second === undefined;
};
