import { AUDIT_LOG_TABLE } from '../audit/audit.constants.ts';
import { toAuditTriggerSql } from '../audit/to-audit-trigger-sql.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { TENANT_ID_COLUMN_SQL } from '../tenancy/tenancy.constants.ts';
import { toRowSecuritySql } from '../tenancy/to-row-security-sql.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import {
  OWNER_ROLE,
  PERMISSIONS_TABLE,
  ROLE_PERMISSIONS_TABLE,
  ROLES_LOG_VIEW,
  ROLES_TABLE,
  USER_ROLES_TABLE,
} from './permissions.constants.ts';

type GuardArgs = {
  readonly schemaName: string;
  readonly targets: RolesTargets;
};

type RolesTargets = Readonly<
  Record<
    'members' | 'permissions' | 'rolePermissions' | 'roles' | 'userRoles',
    string
  >
>;

type ToRolesSchemaSqlArgs = {
  readonly appRole: string;
  readonly membersTable: string;
  readonly schema: string;
};

const TENANT_TABLES = [ROLES_TABLE, ROLE_PERMISSIONS_TABLE, USER_ROLES_TABLE];

const AUDIT_COLUMNS_SQL = `created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid`;

const toTablesSql = (
  targets: RolesTargets,
) => `CREATE TABLE ${targets.permissions} (
  key text PRIMARY KEY,
  resource text NOT NULL,
  action text NOT NULL,
  retired_at timestamptz,
  ${AUDIT_COLUMNS_SQL},
  UNIQUE (resource, action),
  CHECK (key = action || '_' || resource)
);
CREATE TABLE ${targets.roles} (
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
CREATE TABLE ${targets.rolePermissions} (
  ${TENANT_ID_COLUMN_SQL},
  role_id uuid NOT NULL,
  permission_key text NOT NULL REFERENCES ${targets.permissions} (key),
  ${AUDIT_COLUMNS_SQL},
  PRIMARY KEY (tenant_id, role_id, permission_key),
  FOREIGN KEY (tenant_id, role_id) REFERENCES ${targets.roles} (tenant_id, id) ON DELETE CASCADE
);
CREATE TABLE ${targets.userRoles} (
  ${TENANT_ID_COLUMN_SQL},
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  ${AUDIT_COLUMNS_SQL},
  PRIMARY KEY (tenant_id, user_id, role_id),
  FOREIGN KEY (tenant_id, user_id) REFERENCES ${targets.members} (tenant_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id, role_id) REFERENCES ${targets.roles} (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX user_roles_role ON ${targets.userRoles} (tenant_id, role_id);`;

const toRoleGuardSql = ({ schemaName, targets }: GuardArgs) => {
  const guard = `${schemaName}.guard_system_role`;

  return `CREATE FUNCTION ${guard}()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, ${schemaName}, pg_temp
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_system THEN
      RAISE EXCEPTION 'The system role "%" cannot be deleted.', OLD.key
        USING ERRCODE = 'restrict_violation';
    END IF;

    RETURN OLD;
  END IF;

  IF NEW.is_system IS DISTINCT FROM OLD.is_system THEN
    RAISE EXCEPTION 'The role "%" cannot become or stop being the system role.', OLD.key
      USING ERRCODE = 'restrict_violation';
  END IF;

  IF OLD.is_system AND (NEW.tenant_id, NEW.id, NEW.key) IS DISTINCT FROM (OLD.tenant_id, OLD.id, OLD.key) THEN
    RAISE EXCEPTION 'Only the name and description of the system role "%" can change.', OLD.key
      USING ERRCODE = 'restrict_violation';
  END IF;

  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION ${guard}() FROM PUBLIC;
CREATE TRIGGER system_role_guard
  BEFORE UPDATE OR DELETE ON ${targets.roles}
  FOR EACH ROW EXECUTE FUNCTION ${guard}();`;
};

const toGrantGuardSql = ({ schemaName, targets }: GuardArgs) => {
  const guard = `${schemaName}.guard_system_role_grant`;

  return `CREATE FUNCTION ${guard}()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, ${schemaName}, pg_temp
AS $$
BEGIN
  IF EXISTS (
    SELECT FROM ${targets.roles}
    WHERE tenant_id = NEW.tenant_id AND id = NEW.role_id AND is_system
  ) THEN
    RAISE EXCEPTION 'The system role holds every key, so it takes no rows in ${ROLE_PERMISSIONS_TABLE}.'
      USING ERRCODE = 'restrict_violation';
  END IF;

  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION ${guard}() FROM PUBLIC;
CREATE TRIGGER system_role_guard
  BEFORE INSERT OR UPDATE ON ${targets.rolePermissions}
  FOR EACH ROW EXECUTE FUNCTION ${guard}();`;
};

const toLogViewSql = ({
  appRole,
  schema,
}: Omit<ToRolesSchemaSqlArgs, 'membersTable'>) => {
  const view = toSessionTarget({ schema, table: ROLES_LOG_VIEW });
  const tables = TENANT_TABLES.map((table) => `'${table}'`).join(', ');

  return `CREATE VIEW ${view} WITH (security_invoker = true) AS
SELECT id, tenant_id, table_name, row_key, action, changes, actor_id, actor_kind, at, transaction_id
FROM ${toSessionTarget({ schema, table: AUDIT_LOG_TABLE })}
WHERE table_name IN (${tables});
GRANT SELECT ON TABLE ${view} TO ${toSafeName(appRole)};`;
};

export const toRolesSchemaSql = ({
  appRole,
  membersTable,
  schema,
}: ToRolesSchemaSqlArgs) => {
  const roleName = toSafeName(appRole);
  const schemaName = toSafeName(schema);
  const targets = {
    members: toSessionTarget({ schema, table: membersTable }),
    permissions: toSessionTarget({ schema, table: PERMISSIONS_TABLE }),
    rolePermissions: toSessionTarget({ schema, table: ROLE_PERMISSIONS_TABLE }),
    roles: toSessionTarget({ schema, table: ROLES_TABLE }),
    userRoles: toSessionTarget({ schema, table: USER_ROLES_TABLE }),
  };

  return [
    toTablesSql(targets),
    ...TENANT_TABLES.map((table) => toRowSecuritySql({ schema, table })),
    `GRANT SELECT ON TABLE ${targets.permissions} TO ${roleName};`,
    ...TENANT_TABLES.map(
      (table) =>
        `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE ${toSessionTarget({ schema, table })} TO ${roleName};`,
    ),
    toRoleGuardSql({ schemaName, targets }),
    toGrantGuardSql({ schemaName, targets }),
    toAuditTriggerSql({ key: ['key'], schema, table: PERMISSIONS_TABLE }),
    toAuditTriggerSql({ key: ['id'], schema, table: ROLES_TABLE }),
    toAuditTriggerSql({
      key: ['role_id', 'permission_key'],
      schema,
      table: ROLE_PERMISSIONS_TABLE,
    }),
    toAuditTriggerSql({
      key: ['user_id', 'role_id'],
      schema,
      table: USER_ROLES_TABLE,
    }),
    toLogViewSql({ appRole, schema }),
  ].join('\n');
};
