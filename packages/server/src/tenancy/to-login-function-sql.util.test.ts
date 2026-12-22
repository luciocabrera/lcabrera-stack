import { describe, expect, it } from 'vite-plus/test';

import { toLoginFunctionSql } from './to-login-function-sql.util.ts';

const args = {
  body: '  SELECT 1',
  columns: ['one integer', 'two text'],
  name: 'login_things',
  role: 'app_user',
  schema: 'app',
  userIdType: 'uuid',
};

describe('toLoginFunctionSql', () => {
  it('defines a security definer function that only the role may run', () => {
    expect(toLoginFunctionSql(args))
      .toBe(`CREATE OR REPLACE FUNCTION "app".login_things(user_id uuid)
RETURNS TABLE (
  one integer,
  two text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, "app", pg_temp
AS $$
  SELECT 1
$$;
REVOKE ALL ON FUNCTION "app".login_things FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "app".login_things TO "app_user";`);
  });

  it.each([{ role: 'App' }, { schema: 'app; --' }])(
    'refuses an unsafe name in %j',
    (unsafe) => {
      expect(() => toLoginFunctionSql({ ...args, ...unsafe })).toThrow(
        'Unsafe identifier',
      );
    },
  );
});
