import type { TransactionClient } from '../db/db.types.ts';
import type { PermissionSet } from './permissions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import {
  OWN_ACTION_SUFFIX,
  PERMISSIONS_TABLE,
  ROLE_PERMISSIONS_TABLE,
  ROLES_TABLE,
  USER_ROLES_TABLE,
} from './permissions.constants.ts';
import { toUserId } from './to-user-id.util.ts';

type HeldPermissionsRow<TKey extends string> = {
  readonly is_owner: boolean;
  readonly keys: readonly TKey[];
};

type LoadUserPermissionsArgs = {
  readonly schema: string;
  readonly tx: TransactionClient;
  readonly userId: string;
};

const toHeldPermissionsSql = (schema: string) => {
  const permissions = toSessionTarget({ schema, table: PERMISSIONS_TABLE });
  const rolePermissions = toSessionTarget({
    schema,
    table: ROLE_PERMISSIONS_TABLE,
  });
  const roles = toSessionTarget({ schema, table: ROLES_TABLE });
  const userRoles = toSessionTarget({ schema, table: USER_ROLES_TABLE });

  return `WITH held AS (
  SELECT held_role.tenant_id, held_role.id, held_role.is_system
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
      EXISTS (SELECT FROM held WHERE held.is_system)
      OR EXISTS (
        SELECT FROM ${rolePermissions} AS role_grant
        JOIN held ON (held.tenant_id, held.id) = (role_grant.tenant_id, role_grant.role_id)
        WHERE role_grant.permission_key = permission.key
      )
    )
)
SELECT
  EXISTS (SELECT FROM held WHERE held.is_system) AS is_owner,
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
  schema,
  tx,
  userId,
}: LoadUserPermissionsArgs) => {
  const text = toHeldPermissionsSql(schema);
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
