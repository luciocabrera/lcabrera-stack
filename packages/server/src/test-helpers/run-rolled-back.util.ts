import type { TransactionClient } from '../db/db.types.ts';

import { rollbackTransaction } from '../db/rollback-transaction.util.ts';
import { runQuery } from '../db/run-query.util.ts';

type RunRolledBackArgs<TResult> = {
  readonly client: TransactionClient;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
};

export const runRolledBack = async <TResult>({
  client,
  run,
}: RunRolledBackArgs<TResult>) => {
  await runQuery({ text: 'BEGIN', tx: client, values: [] });

  try {
    return await run(client);
  } finally {
    await rollbackTransaction({ client });
  }
};
