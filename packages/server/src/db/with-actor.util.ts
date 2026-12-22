import type { Actor, TransactionClient } from './db.types.ts';

import { assertActor } from './assert-actor.util.ts';
import { setActor } from './set-actor.util.ts';
import { toTenantId } from './to-tenant-id.util.ts';
import { withTransaction } from './with-transaction.util.ts';

type WithActorArgs<TResult> = {
  readonly actor: Actor;
  readonly run: (tx: TransactionClient) => Promise<TResult>;
  readonly tenantId: string;
};

export const withActor = async <TResult>({
  actor,
  run,
  tenantId,
}: WithActorArgs<TResult>) => {
  assertActor({ actor });
  toTenantId({ tenantId });

  return withTransaction({
    run: async (tx) => {
      await setActor({ actor, tenantId, tx });

      return run(tx);
    },
  });
};
