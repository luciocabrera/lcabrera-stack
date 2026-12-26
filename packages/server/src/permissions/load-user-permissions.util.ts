import type { TransactionClient } from '../db/db.types.ts';
import type { PermissionSet } from './permissions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import {
  OWN_ACTION_SUFFIX,
  OWNER_MEMBER_STATUS,
} from './permissions.constants.ts';
import { toRolesTargets } from './to-roles-targets.util.ts';
import { toUserId } from './to-user-id.util.ts';

type HeldPermissionsRow<TKey extends string> = {
  readonly is_owner: boolean;
  readonly keys: readonly TKey[];
};

type LoadUserPermissionsArgs = {
  readonly membersTable: string;
  readonly schema: string;
  readonly tx: TransactionClient;
  readonly userId: string;
};

type ToHeldPermissionsSqlArgs = {
  readonly membersTable: string;
  readonly schema: string;
};

const toHeldPermissionsSql = ({
  membersTable,
  schema,
}: ToHeldPermissionsSqlArgs) => {
  const members = toSessionTarget({ schema, table: membersTable });
  const { permissions, rolePermissions, roles, userRoles } =
    toRolesTargets(schema);

  return `WITH held AS (
  SELECT held_role.tenant_id, held_role.id,
    held_role.is_system AND EXISTS (
      SELECT FROM ${members} AS membership
      WHERE (membership.tenant_id, membership.user_id) = (holder.tenant_id, holder.user_id)
        AND membership.status = '${OWNER_MEMBER_STATUS}'
    ) AS is_owner
  FROM ${userRoles} AS holder
  JOIN ${roles} AS held_role
    ON (held_role.tenant_id, held_role.id) = (holder.tenant_id, holder.role_id)
  WHERE holder.user_id = $1::uuid
    AND holder.tenant_id = ${CURRENT_TENANT_SQL}
), granted AS (
  SELECT permission.key, permission.resource, permission.action
  FROM ${permissions} AS permission
  WHERE permission.retired_at IS NULL
    AND (
      EXISTS (SELECT FROM held WHERE held.is_owner)
      OR EXISTS (
        SELECT FROM ${rolePermissions} AS role_grant
        JOIN held ON (held.tenant_id, held.id) = (role_grant.tenant_id, role_grant.role_id)
        WHERE role_grant.permission_key = permission.key
      )
    )
)
SELECT
  EXISTS (SELECT FROM held WHERE held.is_owner) AS is_owner,
  ARRAY(
    SELECT granted.key FROM granted
    UNION
    SELECT own.key
    FROM ${permissions} AS own
    JOIN granted
      ON (own.resource, own.action) = (granted.resource, granted.action || '${OWN_ACTION_SUFFIX}')
    WHERE own.retired_at IS NULL
    ORDER BY 1
  ) AS keys`;
};

export const loadUserPermissions = async <TKey extends string = string>({
  membersTable,
  schema,
  tx,
  userId,
}: LoadUserPermissionsArgs) => {
  const text = toHeldPermissionsSql({ membersTable, schema });
  const { rows } = await runQuery<HeldPermissionsRow<TKey>>({
    text,
    tx,
    values: [toUserId(userId)],
  });
  const [row] = rows;
  const permissions: PermissionSet<TKey> = Object.assign(new Set(row?.keys), {
    isOwner: row?.is_owner ?? false,
  });

  return permissions;
};
