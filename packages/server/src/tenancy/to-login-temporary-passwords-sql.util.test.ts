import { describe, expect, it } from 'vite-plus/test';

import { toLoginTemporaryPasswordsSql } from './to-login-temporary-passwords-sql.util.ts';

const args = { role: 'app_user', schema: 'app', table: 'temporary_passwords' };

describe('toLoginTemporaryPasswordsSql', () => {
  it('reads the unused, unexpired temporary passwords of one user under the try cap', () => {
    expect(toLoginTemporaryPasswordsSql(args))
      .toBe(`CREATE OR REPLACE FUNCTION "app".login_temporary_passwords(user_id "app"."temporary_passwords".user_id%TYPE)
RETURNS TABLE (
  id "app"."temporary_passwords".id%TYPE,
  tenant_id "app"."temporary_passwords".tenant_id%TYPE,
  secret_hash "app"."temporary_passwords".secret_hash%TYPE,
  purpose "app"."temporary_passwords".purpose%TYPE,
  expires_at "app"."temporary_passwords".expires_at%TYPE,
  failed_attempts "app"."temporary_passwords".failed_attempts%TYPE
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, "app", pg_temp
AS $$
  SELECT temporary_password.id, temporary_password.tenant_id, temporary_password.secret_hash, temporary_password.purpose, temporary_password.expires_at, temporary_password.failed_attempts
  FROM "app"."temporary_passwords" AS temporary_password
  WHERE temporary_password.user_id = login_temporary_passwords.user_id
    AND temporary_password.used_at IS NULL
    AND temporary_password.expires_at > statement_timestamp()
    AND temporary_password.failed_attempts < 5
$$;
REVOKE ALL ON FUNCTION "app".login_temporary_passwords FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "app".login_temporary_passwords TO "app_user";`);
  });

  it.each([{ table: 'Passwords' }, { schema: 'app"' }, { role: 'r-x' }])(
    'refuses an unsafe name in %j',
    (unsafe) => {
      expect(() =>
        toLoginTemporaryPasswordsSql({ ...args, ...unsafe }),
      ).toThrow('Unsafe identifier');
    },
  );
});
