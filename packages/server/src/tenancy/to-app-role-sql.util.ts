import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toSafeName } from './to-safe-name.util.ts';

type ToAppRoleSqlArgs = {
  readonly owner: string;
  readonly role: string;
  readonly schema: string;
  readonly sequences?: readonly string[];
  readonly tables: readonly string[];
};

export const toAppRoleSql = ({
  owner,
  role,
  schema,
  sequences = [],
  tables,
}: ToAppRoleSqlArgs) => {
  const roleName = toSafeName(role);
  const schemaName = toSafeName(schema);
  const tableGrants = tables.map(
    (table) =>
      `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE ${toSessionTarget({ schema, table })} TO ${roleName};`,
  );
  const sequenceGrants = sequences.map(
    (sequence) =>
      `GRANT USAGE ON SEQUENCE ${toSessionTarget({ schema, table: sequence })} TO ${roleName};`,
  );

  return [
    `DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '${role}') THEN
    CREATE ROLE ${roleName};
  END IF;
END
$$;`,
    `ALTER ROLE ${roleName} WITH LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION;`,
    `REVOKE EXECUTE ON ALL ROUTINES IN SCHEMA ${schemaName} FROM PUBLIC;`,
    `ALTER DEFAULT PRIVILEGES FOR ROLE ${toSafeName(owner)} REVOKE EXECUTE ON ROUTINES FROM PUBLIC;`,
    `REVOKE CREATE ON SCHEMA ${schemaName} FROM PUBLIC, ${roleName};`,
    `GRANT USAGE ON SCHEMA ${schemaName} TO ${roleName};`,
    ...tableGrants,
    ...sequenceGrants,
  ].join('\n');
};
