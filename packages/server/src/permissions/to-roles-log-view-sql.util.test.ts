import { describe, expect, it } from 'vite-plus/test';

import { toRolesLogViewSql } from './to-roles-log-view-sql.util.ts';

describe('toRolesLogViewSql', () => {
  it('reads the change log of the three tenant tables with the rights of the role that queries it', () => {
    expect(toRolesLogViewSql({ appRole: 'app_user', schema: 'app' })).toBe(
      `CREATE VIEW "app"."roles_log" WITH (security_invoker = true) AS
SELECT id, tenant_id, table_name, row_key, action, changes, actor_id, actor_kind, at, transaction_id
FROM "app"."audit_log"
WHERE table_name IN ('roles', 'role_permissions', 'user_roles');
GRANT SELECT ON TABLE "app"."roles_log" TO "app_user";`,
    );
  });

  it.each([{ appRole: 'App' }, { schema: 'app"; --' }])(
    'refuses an unsafe name in %j',
    (unsafe) => {
      expect(() =>
        toRolesLogViewSql({
          appRole: 'app_user',
          schema: 'app',
          ...unsafe,
        }),
      ).toThrow('Unsafe identifier');
    },
  );
});
