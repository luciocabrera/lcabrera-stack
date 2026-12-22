import { toSafeName } from './to-safe-name.util.ts';

type ToLoginFunctionSqlArgs = {
  readonly body: string;
  readonly columns: readonly string[];
  readonly name: string;
  readonly role: string;
  readonly schema: string;
  readonly userIdType: string;
};

export const toLoginFunctionSql = ({
  body,
  columns,
  name,
  role,
  schema,
  userIdType,
}: ToLoginFunctionSqlArgs) => {
  const schemaName = toSafeName(schema);
  const target = `${schemaName}.${name}`;

  return `CREATE OR REPLACE FUNCTION ${target}(user_id ${userIdType})
RETURNS TABLE (
${columns.map((column) => `  ${column}`).join(',\n')}
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, ${schemaName}, pg_temp
AS $$
${body}
$$;
REVOKE ALL ON FUNCTION ${target} FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ${target} TO ${toSafeName(role)};`;
};
