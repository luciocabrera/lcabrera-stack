import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { isLastOwner } from './is-last-owner.util.ts';

const USER = '0198C0DE-0000-7000-8000-000000000001';
const OTHER = '0198c0de-0000-7000-8000-000000000002';

const OWNERS_SQL = `SELECT holder.user_id
FROM "app"."user_roles" AS holder
JOIN "app"."roles" AS owner_role
  ON (owner_role.tenant_id, owner_role.id) = (holder.tenant_id, holder.role_id)
JOIN "app"."members" AS membership
  ON (membership.tenant_id, membership.user_id) = (holder.tenant_id, holder.user_id)
WHERE owner_role.is_system
  AND membership.status = 'active'
  AND holder.tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid
ORDER BY holder.user_id
FOR UPDATE OF holder, membership`;

const query = vi.fn();
const tx = { query } as unknown as TransactionClient;
const args = { membersTable: 'members', schema: 'app', tx, userId: USER };

beforeEach(() => {
  query.mockReset();
});

describe('isLastOwner', () => {
  it.each([
    { expected: true, owners: [USER.toLowerCase()], who: 'the person alone' },
    { expected: false, owners: [], who: 'no one' },
    { expected: false, owners: [OTHER], who: 'someone else' },
    {
      expected: false,
      owners: [USER.toLowerCase(), OTHER],
      who: 'the person, then someone else',
    },
    {
      expected: false,
      owners: [OTHER, USER.toLowerCase()],
      who: 'someone else, then the person',
    },
  ])(
    'locks the active owners and answers $expected when they are $who',
    async ({ expected, owners }) => {
      query.mockResolvedValue({
        rows: owners.map((owner) => ({ user_id: owner })),
      });

      await expect(isLastOwner(args)).resolves.toBe(expected);
      expect(query.mock.calls).toEqual([[OWNERS_SQL, []]]);
    },
  );

  it.each([
    {
      error: new Error('Unsafe identifier: "members x"'),
      membersTable: 'members x',
      userId: USER,
    },
    {
      error: new RangeError('userId must be a uuid.'),
      membersTable: 'members',
      userId: 'user-1',
    },
  ])(
    'throws $error.name "$error.message" before any query',
    async ({ error, membersTable, userId }) => {
      await expect(
        isLastOwner({ ...args, membersTable, userId }),
      ).rejects.toThrow(error);
      expect(query).not.toHaveBeenCalled();
    },
  );
});
