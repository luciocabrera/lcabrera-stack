import type { TransactionClient } from '../db/db.types.ts';
import type { RoleLabel, StartingRole } from './permissions.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { OWNER_ROLE } from './permissions.constants.ts';

type WriteTenantRolesArgs = {
  readonly owner: RoleLabel;
  readonly roles: readonly StartingRole[];
  readonly targets: {
    readonly rolePermissions: string;
    readonly roles: string;
  };
  readonly tenantId: string;
  readonly tx: TransactionClient;
};

export const writeTenantRoles = async ({
  owner,
  roles,
  targets,
  tenantId,
  tx,
}: WriteTenantRolesArgs) => {
  const seeded = [
    { ...owner, isSystem: true, key: OWNER_ROLE.key },
    ...roles.map((role) => ({ ...role, isSystem: false })),
  ];
  const grants = roles.flatMap(({ key, permissions }) =>
    permissions.map((permission) => ({ permission, role: key })),
  );

  const { rows } = await runQuery<{ readonly key: string }>({
    text: `WITH seeded AS (
  INSERT INTO ${targets.roles} (tenant_id, key, name, description, is_system)
  SELECT $1::uuid, * FROM unnest($2::text[], $3::text[], $4::text[], $5::boolean[])
  ON CONFLICT (tenant_id, key) DO NOTHING
  RETURNING id, key
), granted AS (
  INSERT INTO ${targets.rolePermissions} (tenant_id, role_id, permission_key)
  SELECT $1::uuid, seeded.id, pair.permission_key
  FROM seeded JOIN unnest($6::text[], $7::text[]) AS pair (role_key, permission_key)
    ON pair.role_key = seeded.key
  ON CONFLICT DO NOTHING
)
SELECT key FROM seeded`,
    tx,
    values: [
      tenantId,
      seeded.map(({ key }) => key),
      seeded.map(({ name }) => name),
      seeded.map(({ description }) => description),
      seeded.map(({ isSystem }) => isSystem),
      grants.map(({ role }) => role),
      grants.map(({ permission }) => permission),
    ],
  });

  return {
    created: rows
      .map(({ key }) => key)
      .toSorted((left, right) => left.localeCompare(right)),
  };
};
