import type { TransactionClient } from '../db/db.types.ts';
import type { PermissionSet } from './permissions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { canGrant } from './can-grant.util.ts';
import { toRolesTargets } from './to-roles-targets.util.ts';
import { toUserId } from './to-user-id.util.ts';

type CanActOnArgs<TKey extends string> = {
  readonly granter: PermissionSet<TKey>;
  readonly membersTable: string;
  readonly schema: string;
  readonly tx: TransactionClient;
  readonly userId: string;
};

type HeldRolesRow<TKey extends string> = {
  readonly holds_system_role: boolean;
  readonly is_member: boolean;
  readonly keys: readonly TKey[];
};

type ToHeldRolesSqlArgs = {
  readonly membersTable: string;
  readonly schema: string;
};

const toHeldRolesSql = ({ membersTable, schema }: ToHeldRolesSqlArgs) => {
  const members = toSessionTarget({ schema, table: membersTable });
  const { permissions, rolePermissions, roles, userRoles } =
    toRolesTargets(schema);

  return `WITH held AS (
  SELECT held_role.tenant_id, held_role.id, held_role.is_system
  FROM ${userRoles} AS holder
  JOIN ${roles} AS held_role
    ON (held_role.tenant_id, held_role.id) = (holder.tenant_id, holder.role_id)
  WHERE holder.user_id = $1::uuid
    AND holder.tenant_id = ${CURRENT_TENANT_SQL}
)
SELECT
  EXISTS (
    SELECT FROM ${members} AS membership
    WHERE membership.user_id = $1::uuid
      AND membership.tenant_id = ${CURRENT_TENANT_SQL}
  ) AS is_member,
  EXISTS (SELECT FROM held WHERE held.is_system) AS holds_system_role,
  ARRAY(
    SELECT DISTINCT permission.key
    FROM ${rolePermissions} AS role_grant
    JOIN held ON (held.tenant_id, held.id) = (role_grant.tenant_id, role_grant.role_id)
    JOIN ${permissions} AS permission ON permission.key = role_grant.permission_key
    WHERE permission.retired_at IS NULL
    ORDER BY 1
  ) AS keys`;
};

export const canActOn = async <TKey extends string>({
  granter,
  membersTable,
  schema,
  tx,
  userId,
}: CanActOnArgs<TKey>) => {
  const text = toHeldRolesSql({ membersTable, schema });
  const { rows } = await runQuery<HeldRolesRow<TKey>>({
    text,
    tx,
    values: [toUserId(userId)],
  });

  const [row] = rows;

  return (
    row?.is_member === true &&
    canGrant({
      granter,
      isSystemRole: row.holds_system_role,
      permissions: row.keys,
    })
  );
};
