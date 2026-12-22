import type { TransactionClient } from './db.types.ts';

import { setTenant } from './set-tenant.util.ts';
import { toTenantId } from './to-tenant-id.util.ts';
import { withTransaction } from './with-transaction.util.ts';

type WithTenantArgs<TResult> = {
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenantId: string;
};

export const withTenant = async <TResult>({
  run,
  tenantId,
}: WithTenantArgs<TResult>) => {
  toTenantId({ tenantId });

  return withTransaction({
    run: async (tx) => {
      await setTenant({ tenantId, tx });

      return run(tx);
    },
  });
};
