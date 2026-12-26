import { describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { runRolledBack } from './run-rolled-back.util.ts';

type ToRecordingClientArgs = {
  readonly beginFailure?: Error;
};

const toRecordingClient = ({ beginFailure }: ToRecordingClientArgs = {}) => {
  const statements: string[] = [];
  const client = {
    query: async (text: string) => {
      statements.push(text);

      if (text === 'BEGIN' && beginFailure) {
        throw beginFailure;
      }

      return { rows: [] };
    },
  } as unknown as TransactionClient;

  return { client, statements };
};

describe('runRolledBack', () => {
  it('runs on the client it was given and rolls back even when the run succeeds', async () => {
    const { client, statements } = toRecordingClient();
    const run = vi.fn().mockResolvedValue('done');

    await expect(runRolledBack({ client, run })).resolves.toBe('done');
    expect(run).toHaveBeenCalledWith(client);
    expect(statements).toEqual(['BEGIN', 'ROLLBACK']);
  });

  it('rolls back and rethrows when the run fails', async () => {
    const { client, statements } = toRecordingClient();
    const failure = new Error('seed exploded');

    await expect(
      runRolledBack({
        client,
        run: async () => {
          throw failure;
        },
      }),
    ).rejects.toBe(failure);
    expect(statements).toEqual(['BEGIN', 'ROLLBACK']);
  });

  it('does not run when the transaction cannot begin', async () => {
    const { client, statements } = toRecordingClient({
      beginFailure: Object.assign(new Error('connection terminated'), {
        code: '08006',
      }),
    });
    const run = vi.fn();

    await expect(runRolledBack({ client, run })).rejects.toThrow(
      'The database rejected the operation.',
    );
    expect(run).not.toHaveBeenCalled();
    expect(statements).toEqual(['BEGIN']);
  });
});
