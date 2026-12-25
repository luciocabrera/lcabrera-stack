import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { TENANT_ID_COLUMN_SQL } from '../tenancy/tenancy.constants.ts';
import { OWNER_ROLE } from './permissions.constants.ts';
import { toRolesTargets } from './to-roles-targets.util.ts';

type ToRolesTablesSqlArgs = {
  readonly membersTable: string;
  readonly schema: string;
};

const AUDIT_COLUMNS_SQL = `created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid`;

export const toRolesTablesSql = ({
  membersTable,
  schema,
}: ToRolesTablesSqlArgs) => {
  const members = toSessionTarget({ schema, table: membersTable });
  const { permissions, rolePermissions, roles, userRoles } =
    toRolesTargets(schema);

  return `CREATE TABLE ${permissions} (
  key text PRIMARY KEY,
  resource text NOT NULL,
  action text NOT NULL,
  retired_at timestamptz,
  ${AUDIT_COLUMNS_SQL},
  UNIQUE (resource, action),
  CHECK (key = action || '_' || resource)
);
CREATE TABLE ${roles} (
  ${TENANT_ID_COLUMN_SQL},
  id uuid NOT NULL DEFAULT uuidv7(),
  key text NOT NULL,
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT false,
  ${AUDIT_COLUMNS_SQL},
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, key),
  CONSTRAINT roles_key_snake_case CHECK (key ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*$'),
  CONSTRAINT roles_system_is_owner CHECK (is_system = (key = '${OWNER_ROLE.key}'))
);
CREATE TABLE ${rolePermissions} (
  ${TENANT_ID_COLUMN_SQL},
  role_id uuid NOT NULL,
  permission_key text NOT NULL REFERENCES ${permissions} (key),
  ${AUDIT_COLUMNS_SQL},
  PRIMARY KEY (tenant_id, role_id, permission_key),
  FOREIGN KEY (tenant_id, role_id) REFERENCES ${roles} (tenant_id, id) ON DELETE CASCADE
);
CREATE TABLE ${userRoles} (
  ${TENANT_ID_COLUMN_SQL},
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  ${AUDIT_COLUMNS_SQL},
  PRIMARY KEY (tenant_id, user_id, role_id),
  FOREIGN KEY (tenant_id, user_id) REFERENCES ${members} (tenant_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id, role_id) REFERENCES ${roles} (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX user_roles_role ON ${userRoles} (tenant_id, role_id);`;
};
