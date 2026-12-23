import type { ExecutorOptions, TransactionClient } from '../db/db.types.ts';
import type { RoleLabel, StartingRole } from './permissions.types.ts';

import { toTenantId } from '../db/to-tenant-id.util.ts';
import { withTransaction } from '../db/with-transaction.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { assertStartingRoles } from './assert-starting-roles.util.ts';
import {
  OWNER_ROLE,
  ROLE_PERMISSIONS_TABLE,
  ROLES_TABLE,
} from './permissions.constants.ts';
import { writeTenantRoles } from './write-tenant-roles.util.ts';

type SeedTenantRolesArgs = ExecutorOptions & {
  readonly owner?: RoleLabel;
  readonly roles: readonly StartingRole[];
  readonly schema: string;
  readonly tenantId: string;
};

export const seedTenantRoles = async ({
  owner = { name: OWNER_ROLE.name },
  roles,
  schema,
  tenantId,
  tx,
}: SeedTenantRolesArgs) => {
  const id = toTenantId({ tenantId });
  const targets = {
    rolePermissions: toSessionTarget({ schema, table: ROLE_PERMISSIONS_TABLE }),
    roles: toSessionTarget({ schema, table: ROLES_TABLE }),
  };

  assertStartingRoles(roles);

  const write = (client: TransactionClient) =>
    writeTenantRoles({ owner, roles, targets, tenantId: id, tx: client });

  return tx === undefined ? withTransaction({ run: write }) : write(tx);
};
