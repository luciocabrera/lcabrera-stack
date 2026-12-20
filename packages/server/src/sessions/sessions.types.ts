import type { ExecutorOptions } from '../db/db.types.ts';

export type SessionTable = ExecutorOptions & {
  readonly schema: string;
  readonly table: string;
};

export type SessionToken = null | string | undefined;

export type SessionUserId = number | string;
