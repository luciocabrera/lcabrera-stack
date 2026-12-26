import type { TenantSeed } from './test-helpers.types.ts';

import { getPool } from '../db/get-pool.util.ts';
import { toTenantId } from '../db/to-tenant-id.util.ts';
import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { assertNoFailures } from './assert-no-failures.util.ts';
import { createSecondTenant } from './create-second-tenant.util.ts';
import { runProbes } from './run-probes.util.ts';
import { runRolledBack } from './run-rolled-back.util.ts';
import { seedSecondTenant } from './seed-second-tenant.util.ts';
import { toNoTenantProbes } from './to-no-tenant-probes.util.ts';
import { toSecondTenantProbes } from './to-second-tenant-probes.util.ts';

type AssertTenantIsolationArgs = {
  /** The role the app connects as; the pool's own role must be able to `SET ROLE` to it. */
  readonly appRole: string;
  readonly schema: string;
  /** Writes at least one row into each of `tables`, as `appRole` in the second tenant, through `tx`. */
  readonly seed: TenantSeed;
  readonly tables: readonly string[];
  /** The first tenant, whose rows the test already holds. */
  readonly tenantId: string;
  /** The tenants table, with the `id`, `key` and `name` the login functions read. */
  readonly tenants: string;
  /** A person of the first tenant, who holds no row of the second. */
  readonly userId: number | string;
};

export const assertTenantIsolation = async ({
  appRole,
  schema,
  seed,
  tables,
  tenantId,
  tenants,
  userId,
}: AssertTenantIsolationArgs) => {
  if (tables.length === 0) {
    throw new RangeError('tables must name at least one table.');
  }

  const first = toTenantId({ tenantId });
  const tenantsTarget = toSessionTarget({ schema, table: tenants });
  const noTenantProbes = toNoTenantProbes({ appRole, schema, tables });
  const client = await getPool().connect();

  try {
    const secondTenantFailures = await runRolledBack({
      client,
      run: async (tx) => {
        const second = await createSecondTenant({ target: tenantsTarget, tx });
        await seedSecondTenant({ appRole, seed, tenantId: second, tx });

        return runProbes({
          probes: toSecondTenantProbes({
            appRole,
            first,
            schema,
            second,
            tables,
            userId,
          }),
          tx,
        });
      },
    });
    const noTenantFailures = await runRolledBack({
      client,
      run: (tx) => runProbes({ probes: noTenantProbes, tx }),
    });

    assertNoFailures({
      failures: [...secondTenantFailures, ...noTenantFailures],
      title: 'Tenant isolation does not hold:',
    });
  } finally {
    client.release();
  }
};
