import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import {
  ROLE_PERMISSIONS_TABLE,
  ROLES_TABLE,
} from './permissions.constants.ts';

type ToSystemRoleGrantGuardSqlArgs = {
  readonly schema: string;
};

export const toSystemRoleGrantGuardSql = ({
  schema,
}: ToSystemRoleGrantGuardSqlArgs) => {
  const schemaName = toSafeName(schema);
  const guard = `${schemaName}.guard_system_role_grant`;

  return `CREATE FUNCTION ${guard}()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, ${schemaName}, pg_temp
AS $$
BEGIN
  IF EXISTS (
    SELECT FROM ${toSessionTarget({ schema, table: ROLES_TABLE })}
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
  BEFORE INSERT OR UPDATE ON ${toSessionTarget({ schema, table: ROLE_PERMISSIONS_TABLE })}
  FOR EACH ROW EXECUTE FUNCTION ${guard}();`;
};
