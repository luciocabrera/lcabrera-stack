import { describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { endUserSessions } from './end-user-sessions.util.ts';

describe('endUserSessions', () => {
  it.each([7, '9007199254740993'])(
    'deletes every row of user %s on the client it is given',
    async (userId) => {
      const query = vi.fn().mockResolvedValue({ rows: [{ user_id: userId }] });

      await expect(
        endUserSessions({
          schema: 'app',
          table: 'sessions',
          tx: { query } as unknown as TransactionClient,
          userId,
        }),
      ).resolves.toBeUndefined();
      expect(query.mock.calls).toEqual([
        ['DELETE FROM "app"."sessions" WHERE "user_id" = $1', [userId]],
      ]);
    },
  );

  it('deletes the rows of the user in one tenant when tenantId is passed', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [] });

    await endUserSessions({
      schema: 'app',
      table: 'sessions',
      tenantId: '0198C0DE-0000-7000-8000-0000000000AA',
      tx: { query } as unknown as TransactionClient,
      userId: 7,
    });

    expect(query.mock.calls).toEqual([
      [
        'DELETE FROM "app"."sessions" WHERE "user_id" = $1 AND "tenant_id" = $2',
        [7, '0198c0de-0000-7000-8000-0000000000aa'],
      ],
    ]);
  });

  it('refuses a tenantId that is not a uuid before it reaches the database', async () => {
    const query = vi.fn();

    await expect(
      endUserSessions({
        schema: 'app',
        table: 'sessions',
        tenantId: 'tenant-1',
        tx: { query } as unknown as TransactionClient,
        userId: 7,
      }),
    ).rejects.toThrow('tenantId must be a uuid');
    expect(query).not.toHaveBeenCalled();
  });
});
