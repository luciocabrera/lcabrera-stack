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

/** The values that write a row: each nullable column is optional and takes `undefined`, which writes NULL. */
export type RowValues<TRow> = Flatten<
  {
    readonly [K in keyof TRow as null extends TRow[K] ? K : never]?:
      | Exclude<TRow[K], null>
      | undefined;
  } & {
    readonly [K in keyof TRow as null extends TRow[K] ? never : K]: TRow[K];
  }
>;

export type TransactionClient = ClientBase;

type Flatten<T> = { readonly [K in keyof T]: T[K] };
