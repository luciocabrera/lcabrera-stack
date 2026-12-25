import type { TransactionClient } from '../db/db.types.ts';
import type { Probe } from './test-helpers.types.ts';

import { runQuery } from '../db/run-query.util.ts';
import { PersistenceError } from '../errors/persistence.error.ts';

type ProbeStatementArgs = {
  readonly probe: Probe;
  readonly tx: TransactionClient;
};

export const probeStatement = async ({ probe, tx }: ProbeStatementArgs) => {
  await runQuery({ text: 'SAVEPOINT tenant_isolation_probe', tx, values: [] });

  try {
    await runQuery({
      text: "SELECT set_config('role', $1, true)",
      tx,
      values: [probe.role],
    });

    if (probe.tenantId !== undefined) {
      await runQuery({
        text: "SELECT set_config('app.tenant_id', $1, true)",
        tx,
        values: [probe.tenantId],
      });
    }

    const result = await runQuery({
      text: probe.text,
      tx,
      values: probe.values,
    });

    return { code: undefined, rowCount: result.rowCount ?? 0 };
  } catch (error) {
    if (
      !(error instanceof PersistenceError) ||
      error.fields.code === undefined
    ) {
      throw error;
    }

    return { code: error.fields.code, rowCount: 0 };
  } finally {
    await runQuery({
      text: 'ROLLBACK TO SAVEPOINT tenant_isolation_probe',
      tx,
      values: [],
    });
    await runQuery({
      text: 'RELEASE SAVEPOINT tenant_isolation_probe',
      tx,
      values: [],
    });
  }
};
