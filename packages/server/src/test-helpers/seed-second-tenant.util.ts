import type { TransactionClient } from '../db/db.types.ts';
import type { TenantSeed } from './test-helpers.types.ts';

import { runQuery } from '../db/run-query.util.ts';

type SeedSecondTenantArgs = {
  readonly appRole: string;
  readonly seed: TenantSeed;
  readonly tenantId: string;
  readonly tx: TransactionClient;
};

export const seedSecondTenant = async ({
  appRole,
  seed,
  tenantId,
  tx,
}: SeedSecondTenantArgs) => {
  await runQuery({
    text: "SELECT set_config('role', $1, true), set_config('app.tenant_id', $2, true)",
    tx,
    values: [appRole, tenantId],
  });
  await seed({ tenantId, tx });
};
