import type { ExecutorOptions } from '../db/db.types.ts';

export type LoginUser = {
  readonly id: SessionUserId;
  /** The hash `hashSecret` stored, or `null` when the account has none. */
  readonly secretHash: null | string;
};

export type SessionTable = ExecutorOptions & {
  readonly schema: string;
  readonly table: string;
};

export type SessionToken = null | string | undefined;

export type SessionUserId = number | string;
