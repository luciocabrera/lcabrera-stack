import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { runRolledBack } from './run-rolled-back.util.ts';

const query = vi.fn();
const client = { query } as unknown as TransactionClient;

const statements = () => query.mock.calls.map(([text]) => text);

beforeEach(() => {
  query.mockReset();
  query.mockResolvedValue({ rows: [] });
});

describe('runRolledBack', () => {
  it('runs on the client it was given and rolls back even when the run succeeds', async () => {
    const run = vi.fn().mockResolvedValue('done');

    await expect(runRolledBack({ client, run })).resolves.toBe('done');
    expect(run).toHaveBeenCalledWith(client);
    expect(statements()).toEqual(['BEGIN', 'ROLLBACK']);
  });

  it('rolls back and rethrows when the run fails', async () => {
    const failure = new Error('seed exploded');

    await expect(
      runRolledBack({
        client,
        run: async () => {
          throw failure;
        },
      }),
    ).rejects.toBe(failure);
    expect(statements()).toEqual(['BEGIN', 'ROLLBACK']);
  });

  it('does not run when the transaction cannot begin', async () => {
    const run = vi.fn();
    query.mockRejectedValueOnce(
      Object.assign(new Error('connection terminated'), { code: '08006' }),
    );

    await expect(runRolledBack({ client, run })).rejects.toThrow(
      'The database rejected the operation.',
    );
    expect(run).not.toHaveBeenCalled();
  });
});
