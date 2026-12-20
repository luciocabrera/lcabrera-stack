import { describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { endSession } from './end-session.util.ts';
import { toTokenHash } from './to-token-hash.util.ts';

const endOn = async (token: null | string | undefined) => {
  const query = vi.fn().mockResolvedValue({ rows: [{ user_id: 7 }] });
  const answer = await endSession({
    schema: 'app',
    table: 'sessions',
    token,
    tx: { query } as unknown as TransactionClient,
  });

  return { answer, calls: query.mock.calls };
};

describe('endSession', () => {
  it('deletes the one row on the client it is given and answers nothing', async () => {
    const token = 'b'.repeat(43);

    await expect(endOn(token)).resolves.toEqual({
      answer: undefined,
      calls: [
        [
          'DELETE FROM "app"."sessions" WHERE "token_hash" = $1',
          [toTokenHash(token)],
        ],
      ],
    });
  });

  it.each([undefined, JSON.parse('null') as null, 'not-a-token'])(
    'has nothing to end for %s',
    async (malformed) => {
      await expect(endOn(malformed)).resolves.toEqual({
        answer: undefined,
        calls: [],
      });
    },
  );
});
