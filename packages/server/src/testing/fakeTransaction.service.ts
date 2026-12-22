/**
 * A stand-in for `db/with-transaction.util.ts` that runs the callback on one fake client,
 * for a suite that tests what a wrapper does inside the transaction rather than the
 * transaction itself: `vi.mock('./with-transaction.util.ts', () => import(…))`.
 */

import { vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

type FakeWithTransactionArgs = {
  readonly run: (tx: TransactionClient) => unknown;
};

export const fakeTx = {
  query: () => undefined,
} as unknown as TransactionClient;

export const withTransaction = vi.fn(({ run }: FakeWithTransactionArgs) =>
  Promise.resolve(run(fakeTx)),
);
