import type { Probe } from './test-helpers.types.ts';

import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { SESSION_ROLE } from './test-helpers.constants.ts';

type ToSecondTenantProbesArgs = {
  readonly appRole: string;
  readonly first: string;
  readonly schema: string;
  readonly second: string;
  readonly tables: readonly string[];
  readonly userId: number | string;
};

const LOGIN_FUNCTIONS = ['login_memberships', 'login_temporary_passwords'];

export const toSecondTenantProbes = ({
  appRole,
  first,
  schema,
  second,
  tables,
  userId,
}: ToSecondTenantProbesArgs) => {
  const schemaName = toSafeName(schema);
  const tableProbes = tables.flatMap((table) => {
    const target = toSessionTarget({ schema, table });
    const fromFirst = { role: appRole, tenantId: first, values: [second] };

    return [
      {
        action: `${target}: the read of its row-level security`,
        expect: 'none',
        failure: `${target}: row-level security is not both enabled and forced, so the table's owner reads every tenant`,
        role: SESSION_ROLE,
        text: 'SELECT 1 FROM pg_catalog.pg_class WHERE oid = $1::regclass AND NOT (relrowsecurity AND relforcerowsecurity)',
        values: [target],
      },
      {
        action: `${target}: a read of the second tenant's own rows`,
        expect: 'some',
        failure: `${target}: the seed wrote no row of the second tenant, so no read can show it hidden`,
        role: appRole,
        tenantId: second,
        text: `SELECT 1 FROM ${target} WHERE tenant_id = $1`,
        values: [second],
      },
      {
        ...fromFirst,
        action: `${target}: a read of the second tenant's rows from the first`,
        expect: 'none',
        failure: `${target}: a read from the first tenant found rows of the second`,
        text: `SELECT 1 FROM ${target} WHERE tenant_id = $1`,
      },
      {
        ...fromFirst,
        action: `${target}: an update of the second tenant's rows from the first`,
        expect: 'none',
        failure: `${target}: an update from the first tenant changed rows of the second`,
        text: `UPDATE ${target} SET tenant_id = tenant_id WHERE tenant_id = $1`,
      },
      {
        ...fromFirst,
        action: `${target}: a delete of the second tenant's rows from the first`,
        expect: 'none',
        failure: `${target}: a delete from the first tenant removed rows of the second`,
        text: `DELETE FROM ${target} WHERE tenant_id = $1`,
      },
      {
        ...fromFirst,
        action: `${target}: an insert naming the second tenant from the first`,
        expect: 'refusal',
        failure: `${target}: an insert naming the second tenant from the first was not refused`,
        text: `INSERT INTO ${target} (tenant_id) VALUES ($1)`,
      },
    ] satisfies readonly Probe[];
  });
  const loginProbes = LOGIN_FUNCTIONS.map(
    (name) =>
      ({
        action: `${schemaName}.${name}: a call with the first tenant's person`,
        expect: 'none',
        failure: `${schemaName}.${name}: a call with the first tenant's person answered rows of the second tenant`,
        role: appRole,
        tenantId: '',
        text: `SELECT 1 FROM ${schemaName}.${name}($1) AS answered WHERE answered.tenant_id = $2`,
        values: [userId, second],
      }) satisfies Probe,
  );

  return [...tableProbes, ...loginProbes];
};
