import type { LoginFunctionTarget } from './tenancy.types.ts';

import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toLoginFunctionSql } from './to-login-function-sql.util.ts';

type ToLoginMembershipsSqlArgs = LoginFunctionTarget & {
  readonly memberships: string;
  readonly tenants: string;
};

export const toLoginMembershipsSql = ({
  memberships,
  role,
  schema,
  tenants,
}: ToLoginMembershipsSqlArgs) => {
  const membershipTable = toSessionTarget({ schema, table: memberships });
  const tenantTable = toSessionTarget({ schema, table: tenants });

  return toLoginFunctionSql({
    body: `  SELECT membership.tenant_id, tenant.key, tenant.name, membership.status
  FROM ${membershipTable} AS membership
  JOIN ${tenantTable} AS tenant ON tenant.id = membership.tenant_id
  WHERE membership.user_id = login_memberships.user_id
    AND membership.status IN ('active', 'invited')`,
    columns: [
      `tenant_id ${membershipTable}.tenant_id%TYPE`,
      `key ${tenantTable}.key%TYPE`,
      `name ${tenantTable}.name%TYPE`,
      `status ${membershipTable}.status%TYPE`,
    ],
    name: 'login_memberships',
    role,
    schema,
    userIdType: `${membershipTable}.user_id%TYPE`,
  });
};
