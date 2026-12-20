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
});
