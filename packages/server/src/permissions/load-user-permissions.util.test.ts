import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { loadUserPermissions } from './load-user-permissions.util.ts';

const USER = '0198C0DE-0000-7000-8000-000000000001';
const TENANT_SQL = "NULLIF(current_setting('app.tenant_id', true), '')::uuid";

const HELD_SQL = `WITH held AS (
  SELECT held_role.tenant_id, held_role.id,
    held_role.is_system AND EXISTS (
      SELECT FROM "app"."memberships" AS membership
      WHERE (membership.tenant_id, membership.user_id) = (holder.tenant_id, holder.user_id)
        AND membership.status = 'active'
    ) AS is_owner
  FROM "app"."user_roles" AS holder
  JOIN "app"."roles" AS held_role
    ON (held_role.tenant_id, held_role.id) = (holder.tenant_id, holder.role_id)
  WHERE holder.user_id = $1::uuid
    AND holder.tenant_id = ${TENANT_SQL}
), granted AS (
  SELECT permission.key, permission.resource, permission.action
  FROM "app"."permissions" AS permission
  WHERE permission.retired_at IS NULL
    AND (
      EXISTS (SELECT FROM held WHERE held.is_owner)
      OR EXISTS (
        SELECT FROM "app"."role_permissions" AS role_grant
        JOIN held ON (held.tenant_id, held.id) = (role_grant.tenant_id, role_grant.role_id)
        WHERE role_grant.permission_key = permission.key
      )
    )
)
SELECT
  EXISTS (SELECT FROM held WHERE held.is_owner) AS is_owner,
  ARRAY(
    SELECT granted.key FROM granted
    UNION
    SELECT own.key
    FROM "app"."permissions" AS own
    JOIN granted
      ON (own.resource, own.action) = (granted.resource, granted.action || '_own')
    WHERE own.retired_at IS NULL
    ORDER BY 1
  ) AS keys`;

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

beforeEach(() => {
  query.mockReset();
});

describe('loadUserPermissions', () => {
  it.each([
    {
      expected: { isOwner: true, keys: ['delete_notes', 'read_notes'] },
      rows: [{ is_owner: true, keys: ['delete_notes', 'read_notes'] }],
    },
    {
      expected: { isOwner: false, keys: ['read_notes'] },
      rows: [{ is_owner: false, keys: ['read_notes'] }],
    },
    { expected: { isOwner: false, keys: [] }, rows: [] },
  ])(
    'reads the held keys in one statement for the lowercased person and answers $expected',
    async ({ expected, rows }) => {
      query.mockResolvedValue({ rows });

      const permissions = await loadUserPermissions({
        membersTable: 'memberships',
        schema: 'app',
        tx,
        userId: USER,
      });

      expect({ isOwner: permissions.isOwner, keys: [...permissions] }).toEqual(
        expected,
      );
      expect(permissions).toBeInstanceOf(Set);
      expect(query.mock.calls).toEqual([[HELD_SQL, [USER.toLowerCase()]]]);
    },
  );

  it.each([
    {
      error: new Error('Unsafe identifier: "memberships; --"'),
      membersTable: 'memberships; --',
      schema: 'app',
      userId: USER,
    },
    {
      error: new Error('Unsafe identifier: "app; --"'),
      membersTable: 'memberships',
      schema: 'app; --',
      userId: USER,
    },
    {
      error: new RangeError('userId must be a uuid.'),
      membersTable: 'memberships',
      schema: 'app',
      userId: 'user-1',
    },
  ])(
    'throws $error.name "$error.message" before any query',
    async ({ error, membersTable, schema, userId }) => {
      await expect(
        loadUserPermissions({ membersTable, schema, tx, userId }),
      ).rejects.toThrow(error);
      expect(query).not.toHaveBeenCalled();
    },
  );
});
