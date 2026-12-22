import { describe, expect, it } from 'vite-plus/test';

import { toAppRoleSql } from './to-app-role-sql.util.ts';

const ROLE_SETUP = `DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'app_user') THEN
    CREATE ROLE "app_user";
  END IF;
END
$$;
ALTER ROLE "app_user" WITH LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION;
REVOKE EXECUTE ON ALL ROUTINES IN SCHEMA "app" FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE "app_owner" REVOKE EXECUTE ON ROUTINES FROM PUBLIC;
REVOKE CREATE ON SCHEMA "app" FROM PUBLIC, "app_user";
GRANT USAGE ON SCHEMA "app" TO "app_user";`;

const target = { owner: 'app_owner', role: 'app_user', schema: 'app' };

describe('toAppRoleSql', () => {
  it('revokes EXECUTE from PUBLIC before it grants anything', () => {
    expect(
      toAppRoleSql({
        ...target,
        sequences: ['notes_id_seq'],
        tables: ['items', 'notes'],
      }),
    ).toBe(`${ROLE_SETUP}
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."items" TO "app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."notes" TO "app_user";
GRANT USAGE ON SEQUENCE "app"."notes_id_seq" TO "app_user";`);
  });

  it('grants no sequence when none is named', () => {
    expect(toAppRoleSql({ ...target, tables: ['items'] })).toBe(`${ROLE_SETUP}
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "app"."items" TO "app_user";`);
  });

  it.each([
    { owner: 'Owner' },
    { role: "x') THEN DROP ROLE y; END IF; END $$; --" },
    { schema: 'app"' },
    { tables: ['items', 'Notes'] },
    { sequences: ['seq"'] },
  ])('refuses an unsafe name in %j', (unsafe) => {
    expect(() =>
      toAppRoleSql({ ...target, tables: ['items'], ...unsafe }),
    ).toThrow('Unsafe identifier');
  });
});
