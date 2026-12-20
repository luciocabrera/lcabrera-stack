import { describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { deleteExpiredSessions } from './delete-expired-sessions.util.ts';

describe('deleteExpiredSessions', () => {
  it('deletes by the database clock on the client it is given', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [] });

    await expect(
      deleteExpiredSessions({
        schema: 'app',
        table: 'sessions',
        tx: { query } as unknown as TransactionClient,
      }),
    ).resolves.toBeUndefined();
    expect(query.mock.calls).toEqual([
      [
        'DELETE FROM "app"."sessions" WHERE "expires_at" <= statement_timestamp()',
        [],
      ],
    ]);
  });
});
