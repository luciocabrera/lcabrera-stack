import type { Probe } from './test-helpers.types.ts';

import { toSessionTarget } from '../sessions/to-session-target.util.ts';

type ToNoTenantProbesArgs = {
  readonly appRole: string;
  readonly schema: string;
  readonly tables: readonly string[];
};

export const toNoTenantProbes = ({
  appRole,
  schema,
  tables,
}: ToNoTenantProbesArgs) =>
  tables.flatMap((table) => {
    const target = toSessionTarget({ schema, table });
    const context = 'with no tenant, on a connection that had one';

    return [
      {
        action: `${target}: a read ${context},`,
        expect: 'none',
        failure: `${target}: a read ${context}, found rows`,
        role: appRole,
        text: `SELECT 1 FROM ${target}`,
        values: [],
      },
      {
        action: `${target}: an insert ${context},`,
        expect: 'refusal',
        failure: `${target}: an insert ${context}, was not refused`,
        role: appRole,
        text: `INSERT INTO ${target} DEFAULT VALUES`,
        values: [],
      },
    ] satisfies readonly Probe[];
  });
