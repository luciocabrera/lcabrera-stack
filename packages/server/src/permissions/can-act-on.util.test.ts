import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { canActOn } from './can-act-on.util.ts';

const USER = '0198C0DE-0000-7000-8000-000000000001';
const TENANT_SQL = "NULLIF(current_setting('app.tenant_id', true), '')::uuid";

const HELD_SQL = `WITH held AS (
  SELECT held_role.tenant_id, held_role.id, held_role.is_system
  FROM "app"."user_roles" AS holder
  JOIN "app"."roles" AS held_role
    ON (held_role.tenant_id, held_role.id) = (holder.tenant_id, holder.role_id)
  WHERE holder.user_id = $1::uuid
    AND holder.tenant_id = ${TENANT_SQL}
)
SELECT
  EXISTS (SELECT FROM held WHERE held.is_system) AS holds_system_role,
  ARRAY(
    SELECT DISTINCT permission.key
    FROM "app"."role_permissions" AS role_grant
    JOIN held ON (held.tenant_id, held.id) = (role_grant.tenant_id, role_grant.role_id)
    JOIN "app"."permissions" AS permission ON permission.key = role_grant.permission_key
    WHERE permission.retired_at IS NULL
    ORDER BY 1
  ) AS keys`;

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;

const toGranter = (keys: readonly string[]) =>
  Object.assign(new Set(keys), { isOwner: false });
const OWNER = Object.assign(new Set<string>(), { isOwner: true });

beforeEach(() => {
  query.mockReset();
});

describe('canActOn', () => {
  it.each([
    {
      expected: true,
      granter: toGranter(['read_notes', 'void_invoices']),
      row: { holds_system_role: false, keys: ['read_notes'] },
      when: 'the granter holds every key the person holds',
    },
    {
      expected: false,
      granter: toGranter(['read_notes']),
      row: { holds_system_role: false, keys: ['read_notes', 'void_invoices'] },
      when: 'the person holds a key the granter lacks',
    },
    {
      expected: false,
      granter: toGranter(['read_notes']),
      row: { holds_system_role: true, keys: [] },
      when: 'the person holds the system role and the granter is no owner',
    },
    {
      expected: true,
      granter: OWNER,
      row: { holds_system_role: true, keys: ['void_invoices'] },
      when: 'the granter is an owner',
    },
  ])(
    'answers $expected in one statement when $when',
    async ({ expected, granter, row }) => {
      query.mockResolvedValue({ rows: [row] });

      await expect(
        canActOn({ granter, schema: 'app', tx, userId: USER }),
      ).resolves.toBe(expected);
      expect(query.mock.calls).toEqual([[HELD_SQL, [USER.toLowerCase()]]]);
    },
  );

  it('answers false when the database answers no row', async () => {
    query.mockResolvedValue({ rows: [] });

    await expect(
      canActOn({
        granter: OWNER,
        schema: 'app',
        tx,
        userId: USER,
      }),
    ).resolves.toBe(false);
  });

  it.each([
    {
      error: new Error('Unsafe identifier: "app; --"'),
      schema: 'app; --',
      userId: USER,
    },
    {
      error: new RangeError('userId must be a uuid.'),
      schema: 'app',
      userId: 'user-1',
    },
  ])(
    'throws $error.name "$error.message" before any query',
    async ({ error, schema, userId }) => {
      await expect(
        canActOn({ granter: toGranter([]), schema, tx, userId }),
      ).rejects.toThrow(error);
      expect(query).not.toHaveBeenCalled();
    },
  );
});
