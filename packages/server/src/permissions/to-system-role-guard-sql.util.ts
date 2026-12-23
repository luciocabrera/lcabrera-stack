import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { ROLES_TABLE } from './permissions.constants.ts';

type ToSystemRoleGuardSqlArgs = {
  readonly schema: string;
};

export const toSystemRoleGuardSql = ({ schema }: ToSystemRoleGuardSqlArgs) => {
  const schemaName = toSafeName(schema);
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
  BEFORE UPDATE OR DELETE ON ${toSessionTarget({ schema, table: ROLES_TABLE })}
  FOR EACH ROW EXECUTE FUNCTION ${guard}();`;
};
