import type { LoginFunctionTarget, TenantTable } from './tenancy.types.ts';

import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { LOGIN_ATTEMPT_LIMIT } from './tenancy.constants.ts';
import { toLoginFunctionSql } from './to-login-function-sql.util.ts';

type ToLoginTemporaryPasswordsSqlArgs = LoginFunctionTarget & TenantTable;

const COLUMNS = [
  'id',
  'tenant_id',
  'secret_hash',
  'purpose',
  'expires_at',
  'failed_attempts',
];

export const toLoginTemporaryPasswordsSql = ({
  role,
  schema,
  table,
}: ToLoginTemporaryPasswordsSqlArgs) => {
  const target = toSessionTarget({ schema, table });
  const selected = COLUMNS.map((column) => `temporary_password.${column}`).join(
    ', ',
  );

  return toLoginFunctionSql({
    body: `  SELECT ${selected}
  FROM ${target} AS temporary_password
  WHERE temporary_password.user_id = login_temporary_passwords.user_id
    AND temporary_password.used_at IS NULL
    AND temporary_password.expires_at > statement_timestamp()
    AND temporary_password.failed_attempts < ${String(LOGIN_ATTEMPT_LIMIT)}`,
    columns: COLUMNS.map((column) => `${column} ${target}.${column}%TYPE`),
    name: 'login_temporary_passwords',
    role,
    schema,
    userIdType: `${target}.user_id%TYPE`,
  });
};
