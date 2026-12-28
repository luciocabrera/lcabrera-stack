import type { CustomTypesConfig, QueryResult, QueryResultRow } from 'pg';

import type { ExecutorOptions } from './db.types.ts';

import { mapDbError } from '../errors/map-db-error.util.ts';
import { getPool } from './get-pool.util.ts';

type RunQueryArgs = ExecutorOptions & {
  readonly text: string;
  readonly types?: CustomTypesConfig;
  readonly values: readonly unknown[];
};

export const runQuery = async <TRow extends QueryResultRow>({
  text,
  tx,
  types,
  values,
}: RunQueryArgs): Promise<QueryResult<TRow>> => {
  try {
    const executor = tx ?? getPool();

    return types === undefined
      ? await executor.query<TRow>(text, [...values])
      : await executor.query<TRow>({ text, types, values: [...values] });
  } catch (error) {
    throw mapDbError(error);
  }
};
