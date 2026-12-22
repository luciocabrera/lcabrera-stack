import type { Actor, TransactionClient } from './db.types.ts';

import { assertActor } from './assert-actor.util.ts';
import { runQuery } from './run-query.util.ts';
import { setTenant } from './set-tenant.util.ts';

type SetActorArgs = {
  readonly actor: Actor;
  readonly tenantId: string;
  readonly tx: TransactionClient;
};

export const setActor = async ({ actor, tenantId, tx }: SetActorArgs) => {
  assertActor({ actor });
  await setTenant({ tenantId, tx });
  await runQuery({
    text: `SELECT set_config('app.actor_id', $1, true), set_config('app.actor_kind', $2, true)`,
    tx,
    values: [actor.id, actor.kind],
  });
};
