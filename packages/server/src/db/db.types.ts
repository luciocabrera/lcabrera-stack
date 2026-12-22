import type { ClientBase } from 'pg';

export type Actor = {
  /** Sent to Postgres as text; a `user` id must be a uuid. */
  readonly id: string;
  readonly kind: ActorKind;
};

export type ActorKind = 'script' | 'system' | 'user' | 'visitor';

export type ExecutorOptions = {
  readonly tx?: TransactionClient;
};

export type TransactionClient = ClientBase;
