import { describe, expect, it } from 'vite-plus/test';

import { toRolesTablesSql } from './to-roles-tables-sql.util.ts';

describe('toRolesTablesSql', () => {
  it('creates the four tables with tenant-first keys, the key checks and the holder index', () => {
    expect(
      toRolesTablesSql({ membersTable: 'memberships', schema: 'app' }),
    ).toBe(
      `CREATE TABLE "app"."permissions" (
  key text PRIMARY KEY,
  resource text NOT NULL,
  action text NOT NULL,
  retired_at timestamptz,
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  UNIQUE (resource, action),
  CHECK (key = action || '_' || resource)
);
CREATE TABLE "app"."roles" (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  id uuid NOT NULL DEFAULT uuidv7(),
  key text NOT NULL,
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, key),
  CONSTRAINT roles_key_snake_case CHECK (key ~ '^[a-z][a-z0-9]*(_[a-z0-9]+)*$'),
  CONSTRAINT roles_system_is_owner CHECK (is_system = (key = 'owner'))
);
CREATE TABLE "app"."role_permissions" (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  role_id uuid NOT NULL,
  permission_key text NOT NULL REFERENCES "app"."permissions" (key),
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  PRIMARY KEY (tenant_id, role_id, permission_key),
  FOREIGN KEY (tenant_id, role_id) REFERENCES "app"."roles" (tenant_id, id) ON DELETE CASCADE
);
CREATE TABLE "app"."user_roles" (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  created_at timestamptz,
  created_by uuid,
  updated_at timestamptz,
  updated_by uuid,
  PRIMARY KEY (tenant_id, user_id, role_id),
  FOREIGN KEY (tenant_id, user_id) REFERENCES "app"."memberships" (tenant_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (tenant_id, role_id) REFERENCES "app"."roles" (tenant_id, id) ON DELETE CASCADE
);
CREATE INDEX user_roles_role ON "app"."user_roles" (tenant_id, role_id);`,
    );
  });

  it.each([{ membersTable: 'memberships"; --' }, { schema: 'app"; --' }])(
    'refuses an unsafe name in %j',
    (unsafe) => {
      expect(() =>
        toRolesTablesSql({
          membersTable: 'memberships',
          schema: 'app',
          ...unsafe,
        }),
      ).toThrow('Unsafe identifier');
    },
  );
});
