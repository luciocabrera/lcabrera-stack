import type { TransactionClient } from './db.types.ts';

import { runQuery } from './run-query.util.ts';
import { toTenantId } from './to-tenant-id.util.ts';

type SetTenantArgs = {
  readonly tenantId: string;
  readonly tx: TransactionClient;
};

export const setTenant = async ({ tenantId, tx }: SetTenantArgs) => {
  const id = toTenantId({ tenantId });
  const { rowCount } = await runQuery({
    text: `SELECT set_config('app.tenant_id', $1, true) WHERE coalesce(nullif(current_setting('app.tenant_id', true), ''), $1) = $1`,
    tx,
    values: [id],
  });

  if (rowCount !== 1) {
    throw new Error('This transaction already runs for another tenant.');
  }
};
